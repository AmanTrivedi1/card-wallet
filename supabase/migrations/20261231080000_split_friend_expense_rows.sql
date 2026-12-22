-- What one expense left between two people. Positive means the friend owes the user.
-- Match debtors and creditors in the same order as split_private.balance_snapshot.
create function split_private.expense_debt(p_expense uuid,p_user uuid,p_friend uuid) returns bigint
language sql stable set search_path = '' as $$
  with positions as (
    select t.member_id,sum(case when e.type='refund' then -t.amount else t.amount end) net
    from public.split_expenses e join (
      select expense_id,member_id,amount_minor amount from public.split_expense_payers
      union all select expense_id,member_id,-amount_minor from public.split_expense_shares
    ) t on t.expense_id=e.id
    where e.id=p_expense group by t.member_id
  ), ranges as (
    select *,sum(abs(net)) over (partition by sign(net) order by member_id) finish
    from positions where net<>0
  )
  select coalesce(sum((least(d.finish,c.finish)-greatest(d.finish+d.net,c.finish-c.net))
    *case when c.member_id=p_user then 1 else -1 end),0)::bigint
  from ranges d join ranges c on d.finish>c.finish-c.net and c.finish>d.finish+d.net
  where d.net<0 and c.net>0
    and ((c.member_id=p_user and d.member_id=p_friend) or (c.member_id=p_friend and d.member_id=p_user));
$$;

-- The extra columns let a friend's expenses use the same rows as a group. The
-- result type changes, so replace the function. Access and paging stay the same.
drop function public.split_friend_history(uuid,uuid,date,uuid);
create function public.split_friend_history(p_user uuid,p_friend uuid,p_date date,p_id uuid)
returns table(id uuid,title text,occurred_on date,total_minor bigint,currency text,group_name text,type text,
  category text,payer_count integer,payer_id uuid,payer_name text,debt_minor bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform split_private.check_actor(p_user);
  if not exists (select 1 from public.split_friendships
    where first_id=least(p_user,p_friend) and second_id=greatest(p_user,p_friend))
    then raise insufficient_privilege; end if;
  return query
    select e.id,e.title,e.occurred_on,e.total_minor,e.currency,
      case when l.kind='group' then l.name end,e.type,e.category,
      (select count(*)::integer from public.split_expense_payers p where p.expense_id=e.id),
      payer.member_id,payer.display_alias,split_private.expense_debt(e.id,p_user,p_friend)
    from public.split_members a join public.split_members b on b.ledger_id=a.ledger_id
    join public.split_ledgers l on l.id=a.ledger_id
    join public.split_expenses e on e.ledger_id=l.id
    left join lateral (
      select p.member_id,m.display_alias from public.split_expense_payers p
      left join public.split_members m on m.ledger_id=e.ledger_id and m.user_id=p.member_id
      where p.expense_id=e.id order by p.member_id limit 1
    ) payer on true
    where a.user_id=p_user and b.user_id=p_friend and a.status='active' and b.status='active'
      and l.archived_at is null and e.deleted_at is null and (p_date is null or (e.occurred_on,e.id)<(p_date,p_id))
      and not exists (
        select 1 from unnest(array[p_user,p_friend]) person
        where not exists (select 1 from public.split_expense_payers p where p.expense_id=e.id and p.member_id=person)
          and not exists (select 1 from public.split_expense_shares s where s.expense_id=e.id and s.member_id=person and s.amount_minor>0)
      )
    order by e.occurred_on desc,e.id desc limit 30;
end;
$$;

revoke all on function split_private.expense_debt(uuid,uuid,uuid) from public,anon,authenticated;
revoke all on function public.split_friend_history(uuid,uuid,date,uuid) from public,anon,authenticated;
grant execute on function public.split_friend_history(uuid,uuid,date,uuid) to authenticated;
