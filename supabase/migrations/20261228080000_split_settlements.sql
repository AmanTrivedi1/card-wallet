-- A participant confirms an already completed payment. No funds are transferred.
create table public.split_settlements (
  id uuid primary key default gen_random_uuid(),
  ledger_id uuid not null references public.split_ledgers on delete cascade,
  sender_id uuid references auth.users on delete set null,
  recipient_id uuid references auth.users on delete set null,
  currency text not null check (currency='INR'),
  amount_minor bigint not null check (amount_minor between 1 and 9007199254740991),
  method text not null check (method in ('cash','bank','app')),
  occurred_on date not null default current_date,
  created_at timestamptz not null default now(),
  status text not null default 'confirmed' check (status in ('confirmed','reversed')),
  revision integer not null default 1,
  check (sender_id<>recipient_id)
);
create index split_payment_history on public.split_settlements(ledger_id,created_at desc,id desc);
alter table public.split_settlements enable row level security;
revoke all on public.split_settlements from public,anon,authenticated;

alter table public.split_activity
  add column settlement_id uuid references public.split_settlements on delete cascade,
  drop constraint split_activity_event_type_check,
  add check (event_type in ('created','edited','invited','revoked','joined','declined',
    'expense_added','default_changed','simplified','restored','payment_recorded','payment_reversed'));
grant select (settlement_id) on public.split_activity to authenticated;

-- Only members of the caller's active ledgers can contribute to this snapshot.
-- Aggregate in integer minor units. Never join raw payer rows to raw shares.
create function split_private.balance_snapshot(p_user uuid,p_ledger uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform split_private.check_actor(p_user);
  return (
    with mine as (
      select l.* from public.split_ledgers l
      join public.split_members m on m.ledger_id=l.id
      where m.user_id=p_user and m.status='active' and l.archived_at is null
        and (p_ledger is null or l.id=p_ledger)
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
    ), payments as (
      select s.* from public.split_settlements s join mine l on l.id=s.ledger_id
      where s.status='confirmed'
    ), movements as (
      select e.ledger_id,e.currency,p.member_id,p.net
      from positions p join expenses e on e.id=p.expense_id
      union all select ledger_id,currency,sender_id,amount_minor from payments
      union all select ledger_id,currency,recipient_id,-amount_minor from payments
    ), totals as (
      select ledger_id,currency,member_id,sum(net) net from movements
      group by ledger_id,currency,member_id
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
      -- A payment offsets the sender's debt, including a simplified payment.
      union all select ledger_id,currency,recipient_id,sender_id,amount_minor from payments
    ), pairs as (
      select ledger_id,currency,least(debtor,creditor) a,greatest(debtor,creditor) b,
        sum(case when debtor<creditor then amount else -amount end) amount
      from transfers group by ledger_id,currency,least(debtor,creditor),greatest(debtor,creditor)
    ), ledgers as (
      select l.id,l.name,l.kind,l.revision,l.simplify_debts,
        coalesce(e.currency,l.default_currency) currency,count(e.id) expense_count,
        coalesce(bool_and(e.valid),true) and not exists (
          select 1 from payments s where s.ledger_id=l.id and
            (not exists (select 1 from members m where m.ledger_id=l.id and m.user_id=s.sender_id)
             or not exists (select 1 from members m where m.ledger_id=l.id and m.user_id=s.recipient_id))
        ) available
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


create or replace function public.split_balances(p_user uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select split_private.balance_snapshot(p_user,null);
$$;

-- Match simplifyDebts: only simplify the sender's connected component, and only
-- if largest-first matching (UUID tie break) actually reduces the transfer count.
create function split_private.payment_due(snapshot jsonb,sender uuid,recipient uuid)
returns numeric language sql stable set search_path = '' as $$
  with recursive edges as (
    select "from" debtor,"to" creditor,amount
    from jsonb_to_recordset(snapshot->'debts') d("from" uuid,"to" uuid,amount numeric)
  ), connected(person) as (
    select sender
    union
    select case when e.debtor=c.person then e.creditor else e.debtor end
    from connected c join edges e on c.person in (e.debtor,e.creditor)
    where (snapshot->>'simplify_debts')::boolean
  ), ranked as (
    select id,net,sum(abs(net)) over (partition by sign(net) order by abs(net) desc,id) finish
    from jsonb_to_recordset(snapshot->'members') m(id uuid,net numeric)
    join connected on person=id where net<>0
  ), simpler as (
    select d.id debtor,c.id creditor,
      least(d.finish,c.finish)-greatest(d.finish+d.net,c.finish-c.net) amount
    from ranked d join ranked c on d.finish>c.finish-c.net and c.finish>d.finish+d.net
    where d.net<0 and c.net>0
  )
  select case when (snapshot->>'simplify_debts')::boolean
    and (select count(*) from simpler)<(select count(*) from edges join connected on person=debtor)
    then (select amount from simpler where debtor=sender and creditor=recipient)
    else (select amount from edges where debtor=sender and creditor=recipient) end;
$$;

create function public.record_settlement(p_user uuid,p_request uuid,p_ledger uuid,p_revision integer,
  p_sender uuid,p_recipient uuid,p_currency text,p_amount bigint,p_method text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  ledger public.split_ledgers;
  prior public.split_activity;
  snapshot jsonb;
  participant_count integer;
  payment uuid;
  signature bytea := sha256(convert_to(jsonb_build_array('payment',p_ledger,p_revision,
    p_sender,p_recipient,p_currency,p_amount,p_method)::text,'UTF8'));
begin
  perform split_private.check_actor(p_user);
  if p_request is null or p_sender is null or p_recipient is null or p_sender=p_recipient
    or p_user not in (p_sender,p_recipient) then raise insufficient_privilege; end if;
  if p_amount is null or p_amount not between 1 and 9007199254740991
    or p_method is null or p_method not in ('cash','bank','app') then raise invalid_parameter_value; end if;

  -- Serialize with expenses, membership changes, reversals and simultaneous repayments.
  select * into ledger from public.split_ledgers where id=p_ledger and archived_at is null for update;
  if not found then raise insufficient_privilege; end if;
  perform 1 from public.split_members where ledger_id=p_ledger and status='active'
    and user_id in (p_sender,p_recipient) order by user_id for update;
  get diagnostics participant_count = row_count;
  if participant_count<>2 then raise insufficient_privilege; end if;

  select * into prior from public.split_activity where actor_id=p_user and request_id=p_request;
  if found then
    if prior.fingerprint<>signature then raise unique_violation; end if;
    return prior.settlement_id;
  end if;
  if ledger.revision is distinct from p_revision or ledger.default_currency is distinct from p_currency
    then raise exception 'Review balance' using errcode='PT409'; end if;
  select value into snapshot from jsonb_array_elements(split_private.balance_snapshot(p_user,p_ledger))
    where value->>'currency'=p_currency and (value->>'available')::boolean;
  if snapshot is null or p_amount>coalesce(split_private.payment_due(snapshot,p_sender,p_recipient),0)
    then raise exception 'Review balance' using errcode='PT409'; end if;

  insert into public.split_settlements(ledger_id,sender_id,recipient_id,currency,amount_minor,method)
    values(p_ledger,p_sender,p_recipient,p_currency,p_amount,p_method) returning id into payment;
  update public.split_ledgers set revision=revision+1 where id=p_ledger;
  insert into public.split_activity(ledger_id,actor_id,request_id,fingerprint,event_type,revision,settlement_id)
    values(p_ledger,p_user,p_request,signature,'payment_recorded',ledger.revision+1,payment);
  return payment;
end;
$$;

-- Reversing is idempotent. Retain the receipt and both events.
create function public.reverse_settlement(p_user uuid,p_payment uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  target uuid;
  next_revision integer;
begin
  perform split_private.check_actor(p_user);
  select l.id into target from public.split_ledgers l
    join public.split_settlements s on s.ledger_id=l.id
    join public.split_members m on m.ledger_id=l.id
    where s.id=p_payment and p_user in (s.sender_id,s.recipient_id)
      and m.user_id=p_user and m.status='active' and l.archived_at is null for update of l,m;
  if not found then raise insufficient_privilege; end if;
  update public.split_settlements set status='reversed',revision=revision+1
    where id=p_payment and status='confirmed';
  if not found then return; end if;
  update public.split_ledgers set revision=revision+1 where id=target returning revision into next_revision;
  insert into public.split_activity(ledger_id,actor_id,request_id,fingerprint,event_type,revision,settlement_id)
    values(target,p_user,gen_random_uuid(),sha256(uuid_send(p_payment)),'payment_reversed',next_revision,p_payment);
end;
$$;

-- Group history is shared. Personal and friend views only include your own payments.
create function public.split_payment_history(p_user uuid,p_group uuid,p_friend uuid,p_payment uuid,
  p_before timestamptz,p_id uuid)
returns table(id uuid,group_name text,sender_id uuid,recipient_id uuid,sender text,recipient text,
  amount_minor bigint,currency text,method text,status text,created_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform split_private.check_actor(p_user);
  return query select s.id,case when l.kind='group' then l.name end,s.sender_id,s.recipient_id,
    a.display_alias,b.display_alias,s.amount_minor,s.currency,s.method,s.status,s.created_at
    from public.split_settlements s join public.split_ledgers l on l.id=s.ledger_id
    join public.split_members m on m.ledger_id=l.id and m.user_id=p_user and m.status='active'
    left join public.split_members a on a.ledger_id=l.id and a.user_id=s.sender_id
    left join public.split_members b on b.ledger_id=l.id and b.user_id=s.recipient_id
    where l.archived_at is null and (p_group is null or l.id=p_group)
      and (p_payment is null or s.id=p_payment)
      and (p_group is not null or p_payment is not null or p_user in (s.sender_id,s.recipient_id))
      and (p_friend is null or (p_user in (s.sender_id,s.recipient_id)
        and p_friend in (s.sender_id,s.recipient_id) and p_friend<>p_user))
      and (p_before is null or (s.created_at,s.id)<(p_before,p_id))
    order by s.created_at desc,s.id desc limit 30;
end;
$$;

revoke all on function split_private.balance_snapshot(uuid,uuid),split_private.payment_due(jsonb,uuid,uuid)
  from public,anon,authenticated;
revoke all on function public.record_settlement(uuid,uuid,uuid,integer,uuid,uuid,text,bigint,text),
  public.reverse_settlement(uuid,uuid),public.split_payment_history(uuid,uuid,uuid,uuid,timestamptz,uuid)
  from public,anon,authenticated;
grant execute on function public.record_settlement(uuid,uuid,uuid,integer,uuid,uuid,text,bigint,text),
  public.reverse_settlement(uuid,uuid),public.split_payment_history(uuid,uuid,uuid,uuid,timestamptz,uuid)
  to authenticated;
