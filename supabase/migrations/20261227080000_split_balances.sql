alter table public.split_ledgers add column simplify_debts boolean not null default false;
alter table public.split_activity
  drop constraint split_activity_event_type_check,
  add check (event_type in ('created','edited','invited','revoked','joined','declined',
    'expense_added','default_changed','simplified','restored'));

-- Only members of the caller's active ledgers can contribute to this snapshot.
-- Aggregate in integer minor units. Never join raw payer rows to raw shares.
create function public.split_balances(p_user uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform split_private.check_actor(p_user);
  return (
    with mine as (
      select l.* from public.split_ledgers l
      join public.split_members m on m.ledger_id=l.id
      where m.user_id=p_user and m.status='active' and l.archived_at is null
    ), members as (
      select m.* from public.split_members m join mine l on l.id=m.ledger_id
      where m.status='active'
    ), expenses as (
      select e.id,e.ledger_id,e.currency,e.total_minor from public.split_expenses e
      join mine l on l.id=e.ledger_id
    ), entries as (
      select p.expense_id,p.member_id,p.amount_minor paid,0 owed
      from public.split_expense_payers p join expenses e on e.id=p.expense_id
      union all
      select s.expense_id,s.member_id,0,s.amount_minor
      from public.split_expense_shares s join expenses e on e.id=s.expense_id
    ), positions as (
      select expense_id,member_id,sum(paid-owed) net from entries group by expense_id,member_id
    ), checked as (
      select e.ledger_id,e.currency,e.id,
        coalesce(sum(t.paid)=e.total_minor and sum(t.owed)=e.total_minor
          and bool_and(m.user_id is not null),false) valid
      from expenses e left join entries t on t.expense_id=e.id
      left join members m on m.ledger_id=e.ledger_id and m.user_id=t.member_id
      group by e.ledger_id,e.currency,e.id,e.total_minor
    ), totals as (
      select e.ledger_id,e.currency,p.member_id,sum(p.net) net
      from positions p join expenses e on e.id=p.expense_id
      group by e.ledger_id,e.currency,p.member_id
    ), ranges as (
      -- Match each expense independently. Overlapping debtor and creditor
      -- intervals assign every paise once, even with multiple payers.
      select *,sum(abs(net)) over (partition by expense_id,sign(net) order by member_id) finish
      from positions where net<>0
    ), transfers as (
      select e.ledger_id,e.currency,d.member_id debtor,c.member_id creditor,
        least(d.finish,c.finish)-greatest(d.finish+d.net,c.finish-c.net) amount
      from ranges d join ranges c on c.expense_id=d.expense_id
      join checked e on e.id=d.expense_id and e.valid
      where d.net<0 and c.net>0 and d.finish>c.finish-c.net and c.finish>d.finish+d.net
    ), pairs as (
      select ledger_id,currency,least(debtor,creditor) a,greatest(debtor,creditor) b,
        sum(case when debtor<creditor then amount else -amount end) amount
      from transfers group by ledger_id,currency,least(debtor,creditor),greatest(debtor,creditor)
    ), ledgers as (
      select l.id,l.name,l.kind,l.revision,l.simplify_debts,
        coalesce(e.currency,l.default_currency) currency,count(e.id) expense_count,
        coalesce(bool_and(e.valid),true) available
      from mine l left join checked e on e.ledger_id=l.id
      group by l.id,l.name,l.kind,l.revision,l.simplify_debts,l.default_currency,e.currency
    )
    select coalesce(jsonb_agg(to_jsonb(l) || jsonb_build_object(
      'members',(select jsonb_agg(jsonb_build_object(
          'id',m.user_id,'name',m.display_alias,'net',coalesce(t.net,0)) order by m.user_id)
        from members m left join totals t on t.ledger_id=m.ledger_id
          and t.currency=l.currency and t.member_id=m.user_id where m.ledger_id=l.id),
      'debts',coalesce((select jsonb_agg(jsonb_build_object(
          'from',case when amount>0 then a else b end,
          'to',case when amount>0 then b else a end,'amount',abs(amount)) order by a,b)
        from pairs where ledger_id=l.id and currency=l.currency and amount<>0),'[]')
    ) order by l.kind,l.name,l.id,l.currency),'[]') from ledgers l
  );
end;
$$;

-- The group preference only changes suggestions. A retry cannot toggle it twice.
create function public.set_split_simplification(p_user uuid,p_group uuid,p_revision integer,p_enabled boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  target public.split_ledgers;
begin
  perform split_private.check_actor(p_user);
  select l.* into target from public.split_ledgers l join public.split_members m on m.ledger_id=l.id
    where l.id=p_group and l.kind='group' and l.creator_id=p_user and l.archived_at is null
      and m.user_id=p_user and m.role='owner' and m.status='active' for update of l,m;
  if not found then raise insufficient_privilege; end if;
  if p_enabled is null then raise invalid_parameter_value; end if;
  if target.simplify_debts=p_enabled then return; end if;
  if target.revision is distinct from p_revision then
    raise exception 'Review ledger' using errcode='PT409';
  end if;
  update public.split_ledgers set simplify_debts=p_enabled where id=p_group;
  perform split_private.record_event(p_group,p_user,case when p_enabled then 'simplified' else 'restored' end);
end;
$$;

-- Only expenses involving both friends, with a stable date + ID cursor.
create function public.split_friend_history(p_user uuid,p_friend uuid,p_date date,p_id uuid)
returns table(id uuid,title text,occurred_on date,total_minor bigint,currency text,group_name text)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform split_private.check_actor(p_user);
  if not exists (select 1 from public.split_friendships
    where first_id=least(p_user,p_friend) and second_id=greatest(p_user,p_friend))
    then raise insufficient_privilege; end if;
  return query
    select e.id,e.title,e.occurred_on,e.total_minor,e.currency,
      case when l.kind='group' then l.name end
    from public.split_members a join public.split_members b on b.ledger_id=a.ledger_id
    join public.split_ledgers l on l.id=a.ledger_id
    join public.split_expenses e on e.ledger_id=l.id
    where a.user_id=p_user and b.user_id=p_friend and a.status='active' and b.status='active'
      and l.archived_at is null and (p_date is null or (e.occurred_on,e.id)<(p_date,p_id))
      and not exists (
        select 1 from unnest(array[p_user,p_friend]) person
        where not exists (select 1 from public.split_expense_payers p where p.expense_id=e.id and p.member_id=person)
          and not exists (select 1 from public.split_expense_shares s where s.expense_id=e.id and s.member_id=person and s.amount_minor>0)
      )
    order by e.occurred_on desc,e.id desc limit 30;
end;
$$;

revoke all on function public.split_balances(uuid),public.set_split_simplification(uuid,uuid,integer,boolean),
  public.split_friend_history(uuid,uuid,date,uuid) from public,anon,authenticated;
grant execute on function public.split_balances(uuid),public.set_split_simplification(uuid,uuid,integer,boolean),
  public.split_friend_history(uuid,uuid,date,uuid) to authenticated;
