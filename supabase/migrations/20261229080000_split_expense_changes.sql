-- Edits, refunds and deletions keep the expense row and record who changed it.
-- Any active member may change an entry. Balances always derive from active entries.
alter table public.split_expenses
  add column deleted_at timestamptz,
  add column original_expense_id uuid references public.split_expenses on delete cascade,
  drop constraint split_expenses_type_check,
  add check (type in ('purchase','iou','refund')),
  add check ((type='refund')=(original_expense_id is not null));
create index split_expense_refunds on public.split_expenses(original_expense_id)
  where original_expense_id is not null;

-- Before and after values for one edit. Notes, payers and shares are only flagged.
alter table public.split_activity
  add column changes jsonb,
  drop constraint split_activity_event_type_check,
  add check (event_type in ('created','edited','invited','revoked','joined','declined',
    'expense_added','expense_edited','expense_deleted','expense_restored','refund_added',
    'default_changed','simplified','restored','payment_recorded','payment_reversed'));
create index split_expense_events on public.split_activity(expense_id,revision desc)
  where expense_id is not null;
grant select (changes) on public.split_activity to authenticated;

-- Same snapshot as before, without deleted entries and with refunds reversed.
create or replace function split_private.balance_snapshot(p_user uuid,p_ledger uuid) returns jsonb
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
      select e.id,e.ledger_id,e.currency,e.total_minor,e.type from public.split_expenses e
      join mine l on l.id=e.ledger_id where e.deleted_at is null
    ), entries as (
      select p.expense_id,p.member_id,p.amount_minor paid,0 owed
      from public.split_expense_payers p join expenses e on e.id=p.expense_id
      union all
      select s.expense_id,s.member_id,0,s.amount_minor
      from public.split_expense_shares s join expenses e on e.id=s.expense_id
    ), positions as (
      -- A refund reverses a purchase. Its receiver holds money that belongs to everyone.
      select t.expense_id,t.member_id,
        sum(case when e.type='refund' then t.owed-t.paid else t.paid-t.owed end) net
      from entries t join expenses e on e.id=t.expense_id group by t.expense_id,t.member_id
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
        coalesce(e.currency,l.default_currency) currency,
        -- A payment still affects the balance after its expense is deleted.
        count(e.id)+(select count(*) from payments s where s.ledger_id=l.id) expense_count,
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

-- Optional expenseId and expenseRevision turn a new entry into an edit.
create or replace function public.save_split_expense(
  p_user uuid,p_request uuid,p_ledger uuid,p_revision integer,p_data jsonb
) returns uuid language plpgsql security definer set search_path='' as $$
declare
  actor uuid := split_private.check_actor(p_user);
  ledger public.split_ledgers%rowtype;
  prior public.split_activity%rowtype;
  fingerprint_value bytea := sha256(convert_to(jsonb_build_array(p_ledger,p_revision,p_data)::text,'UTF8'));
  kind text := p_data->>'type';
  method text := p_data->>'method';
  total bigint := (p_data->>'totalPaise')::bigint;
  payments jsonb := p_data->'payments';
  shares jsonb := p_data->'shares';
  active_ids uuid[];
  expense uuid := (p_data->>'expenseId')::uuid;
  previous public.split_expenses;
  editing boolean := expense is not null;
  payers_changed boolean;
  shares_changed boolean;
  change_summary jsonb;
  rule_values jsonb;
begin
  if p_request is null or kind is null or kind not in ('purchase','iou','default') or (kind='default' and editing)
    or p_data->>'currency' is distinct from 'INR' then raise invalid_parameter_value; end if;
  perform pg_advisory_xact_lock(hashtextextended(actor::text || p_request::text,0));
  select l.* into ledger from public.split_ledgers l
    join public.split_members m on m.ledger_id=l.id
    where l.id=p_ledger and l.archived_at is null and m.user_id=actor and m.status='active'
    for update of l;
  if not found then raise insufficient_privilege; end if;
  select * into prior from public.split_activity where actor_id=actor and request_id=p_request;
  if found then
    if prior.fingerprint<>fingerprint_value then raise unique_violation; end if;
    return coalesce(prior.expense_id,prior.ledger_id);
  end if;
  if editing then
    select * into previous from public.split_expenses where id=expense and ledger_id=p_ledger for update;
    if not found then raise insufficient_privilege; end if;
    if previous.type<>kind then raise invalid_parameter_value; end if;
    -- Another member's edit or deletion must be reviewed, never overwritten.
    if previous.deleted_at is not null
      or previous.revision is distinct from (p_data->>'expenseRevision')::integer then
      raise exception 'Review expense' using errcode='PT412';
    end if;
  end if;
  if ledger.revision is distinct from p_revision then
    raise exception 'Review ledger' using errcode='PT409';
  end if;
  select array_agg(user_id) into active_ids from (
    select user_id from public.split_members where ledger_id=p_ledger and status='active'
    order by user_id for update
  ) members;
  if (ledger.kind='group' and ledger.creator_id is null) or (ledger.kind='direct' and cardinality(active_ids)<>2)
    then raise insufficient_privilege; end if;
  perform split_private.check_allocation(total,method,shares,active_ids);

  if kind='default' then
    if ledger.kind<>'group' or ledger.creator_id<>actor or not exists (
      select 1 from public.split_members where ledger_id=p_ledger and user_id=actor and role='owner'
    ) then raise insufficient_privilege; end if;
    if method not in ('equal','percent','shares') or jsonb_array_length(shares)<>cardinality(active_ids)
      then raise invalid_parameter_value; end if;
    select jsonb_object_agg(id,case when method='percent' then (input/100.0)::numeric(6,2)::text else input::text end)
      into rule_values from jsonb_to_recordset(shares) s(id uuid,input bigint);
    update public.split_ledgers set default_split=jsonb_build_object('method',method,'values',rule_values)
      where id=p_ledger;
  else
    if payments is null or jsonb_array_length(payments) not between 1 and cardinality(active_ids)
      or not exists (
        select 1 from jsonb_to_recordset(payments) p(id uuid,paise bigint)
        having count(distinct id)=jsonb_array_length(payments) and sum(paise)=total
          and bool_and(id=any(active_ids) and paise is not null and paise>0)
      ) then raise invalid_parameter_value; end if;
    if kind='iou' and (ledger.kind<>'direct' or method<>'equal'
      or jsonb_array_length(payments)<>1 or jsonb_array_length(shares)<>1
      or (payments->0->>'id')::uuid=(shares->0->>'id')::uuid)
      then raise invalid_parameter_value; end if;
    if (p_data->>'date') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
       or jsonb_typeof(p_data->'title') is distinct from 'string'
       or jsonb_typeof(p_data->'note') is distinct from 'string' then raise invalid_parameter_value; end if;
    if editing then
      payers_changed := (select jsonb_object_agg(coalesce(member_id,id),amount_minor)
          from public.split_expense_payers where expense_id=expense)
        is distinct from (select jsonb_object_agg(id,paise) from jsonb_to_recordset(payments) p(id uuid,paise bigint));
      shares_changed := (select jsonb_object_agg(coalesce(member_id,id),jsonb_build_array(amount_minor,allocation_input))
          from public.split_expense_shares where expense_id=expense)
        is distinct from (select jsonb_object_agg(id,jsonb_build_array(paise,input))
          from jsonb_to_recordset(shares) s(id uuid,paise bigint,input bigint));
      -- Refunds were divided using the original amounts.
      if (previous.total_minor<>total or payers_changed or shares_changed) and exists (
        select 1 from public.split_expenses where original_expense_id=expense and deleted_at is null
      ) then raise exception 'Refund exists' using errcode='PT423'; end if;
      change_summary := jsonb_strip_nulls(jsonb_build_object(
        'title',case when previous.title<>btrim(p_data->>'title') then jsonb_build_array(previous.title,btrim(p_data->>'title')) end,
        'total',case when previous.total_minor<>total then jsonb_build_array(previous.total_minor,total) end,
        'date',case when previous.occurred_on<>(p_data->>'date')::date then jsonb_build_array(previous.occurred_on,p_data->>'date') end,
        'category',case when previous.category<>p_data->>'category' then jsonb_build_array(previous.category,p_data->>'category') end,
        'method',case when previous.method<>p_data->>'method' then jsonb_build_array(previous.method,p_data->>'method') end,
        'note',case when previous.note<>p_data->>'note' then true end,
        'payers',case when payers_changed then true end,
        'shares',case when shares_changed then true end));
      if change_summary='{}' then return expense; end if;
      update public.split_expenses set title=btrim(p_data->>'title'),category=p_data->>'category',
        note=p_data->>'note',occurred_on=(p_data->>'date')::date,total_minor=total,
        method=p_data->>'method',revision=revision+1 where id=expense;
      update public.split_expenses set title=btrim(p_data->>'title'),category=p_data->>'category'
        where original_expense_id=expense;
      delete from public.split_expense_payers where expense_id=expense;
      delete from public.split_expense_shares where expense_id=expense;
    else
      insert into public.split_expenses(ledger_id,creator_id,type,title,category,note,occurred_on,currency,total_minor,method)
        values(p_ledger,actor,kind,btrim(p_data->>'title'),p_data->>'category',p_data->>'note',
          (p_data->>'date')::date,'INR',total,method) returning id into expense;
    end if;
    insert into public.split_expense_payers(expense_id,member_id,amount_minor)
      select expense,id,paise from jsonb_to_recordset(payments) p(id uuid,paise bigint);
    insert into public.split_expense_shares(expense_id,member_id,amount_minor,allocation_input)
      select expense,id,paise,input from jsonb_to_recordset(shares) s(id uuid,paise bigint,input bigint);
  end if;
  update public.split_ledgers set revision=revision+1 where id=p_ledger;
  insert into public.split_activity(ledger_id,actor_id,request_id,fingerprint,event_type,revision,expense_id,changes)
    values(p_ledger,actor,p_request,fingerprint_value,
      case when kind='default' then 'default_changed' when editing then 'expense_edited' else 'expense_added' end,
      ledger.revision+1,expense,change_summary);
  return coalesce(expense,p_ledger);
end;
$$;

-- Serialize with saves, payments and membership changes in the same ledger.
create function split_private.lock_expense(actor uuid,target uuid) returns public.split_expenses
language plpgsql set search_path = '' as $$
declare
  ledger public.split_ledgers;
  entry public.split_expenses;
  member_count integer;
begin
  select l.* into ledger from public.split_ledgers l
    join public.split_expenses e on e.ledger_id=l.id
    join public.split_members m on m.ledger_id=l.id
    where e.id=target and l.archived_at is null and m.user_id=actor and m.status='active'
    for update of l;
  if not found then raise insufficient_privilege; end if;
  perform 1 from public.split_members where ledger_id=ledger.id and status='active'
    order by user_id for update;
  get diagnostics member_count = row_count;
  if (ledger.kind='group' and ledger.creator_id is null) or (ledger.kind='direct' and member_count<>2)
    then raise insufficient_privilege; end if;
  select * into entry from public.split_expenses where id=target for update;
  return entry;
end;
$$;

-- False once anyone on the entry has left the ledger or deleted their account.
create function split_private.has_active_people(target uuid) returns boolean
language sql stable set search_path = '' as $$
  select not exists (
    select 1 from (
      select expense_id,member_id from public.split_expense_payers
      union all select expense_id,member_id from public.split_expense_shares
    ) p join public.split_expenses e on e.id=p.expense_id
    where e.id=target and not exists (select 1 from public.split_members m
      where m.ledger_id=e.ledger_id and m.user_id=p.member_id and m.status='active')
  );
$$;

-- What each person can still get back after the active refunds.
create function split_private.refundable_shares(original uuid) returns table(member_id uuid,remaining bigint)
language sql stable set search_path = '' as $$
  select s.member_id,(s.amount_minor-coalesce(sum(r.amount_minor),0))::bigint
  from public.split_expense_shares s
  left join public.split_expenses e on e.original_expense_id=s.expense_id and e.deleted_at is null
  left join public.split_expense_shares r on r.expense_id=e.id and r.member_id=s.member_id
  where s.expense_id=original group by s.member_id,s.amount_minor;
$$;

create function split_private.record_expense_event(entry public.split_expenses,actor uuid,event text,
  request uuid,signature bytea) returns void
language plpgsql set search_path = '' as $$
declare
  next_revision integer;
begin
  update public.split_ledgers set revision=revision+1 where id=entry.ledger_id returning revision into next_revision;
  insert into public.split_activity(ledger_id,actor_id,request_id,fingerprint,event_type,revision,expense_id)
    values(entry.ledger_id,actor,request,signature,event,next_revision,entry.id);
end;
$$;

-- The shares are the preview the user approved. Recomputing them under the lock
-- detects any change to the expense or its refunds, and caps the total refunded.
create function public.record_split_refund(p_user uuid,p_request uuid,p_expense uuid,p_receiver uuid,
  p_date date,p_shares jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_actor(p_user);
  original public.split_expenses;
  refund public.split_expenses;
  prior public.split_activity;
  total bigint;
  signature bytea := sha256(convert_to(jsonb_build_array('refund',p_expense,p_receiver,p_date,p_shares)::text,'UTF8'));
begin
  if p_request is null or p_date is null or p_receiver is null
    or jsonb_typeof(p_shares) is distinct from 'array' then raise invalid_parameter_value; end if;
  original := split_private.lock_expense(actor,p_expense);
  select * into prior from public.split_activity where actor_id=actor and request_id=p_request;
  if found then
    if prior.fingerprint<>signature then raise unique_violation; end if;
    return prior.expense_id;
  end if;
  if original.type<>'purchase' then raise invalid_parameter_value; end if;
  if original.deleted_at is not null or not split_private.has_active_people(p_expense)
    then raise exception 'Review expense' using errcode='PT412'; end if;
  if not exists (select 1 from public.split_members
    where ledger_id=original.ledger_id and user_id=p_receiver and status='active')
    then raise invalid_parameter_value; end if;
  select sum(paise) into total from jsonb_to_recordset(p_shares) s(id uuid,paise bigint)
    having count(distinct id)=count(*) and bool_and(paise is not null and paise>0);
  if total is null then raise invalid_parameter_value; end if;

  -- Divide by what is left of each share, so repeated refunds never exceed one.
  if exists (
    with quotas as (
      select member_id,remaining,total::numeric*remaining numerator,sum(remaining) over () pool
      from split_private.refundable_shares(p_expense) where remaining>0
    ), ranked as (
      select member_id,pool,div(numerator,pool) base,
        row_number() over (order by mod(numerator,pool) desc,member_id) position from quotas
    ), expected as (
      select member_id,pool,base+case when position<=total-(select sum(base) from ranked) then 1 else 0 end paise
      from ranked
    )
    select 1 from (select * from expected where paise>0) e
      full join jsonb_to_recordset(p_shares) s(id uuid,paise bigint) on s.id=e.member_id
      where e.paise is distinct from s.paise or total>e.pool
  ) then raise exception 'Review expense' using errcode='PT412'; end if;

  insert into public.split_expenses(ledger_id,creator_id,type,title,category,note,occurred_on,currency,
      total_minor,method,original_expense_id)
    values(original.ledger_id,actor,'refund',original.title,original.category,'',p_date,original.currency,
      total,'exact',p_expense) returning * into refund;
  insert into public.split_expense_payers(expense_id,member_id,amount_minor) values(refund.id,p_receiver,total);
  insert into public.split_expense_shares(expense_id,member_id,amount_minor,allocation_input)
    select refund.id,id,paise,paise from jsonb_to_recordset(p_shares) s(id uuid,paise bigint);
  perform split_private.record_expense_event(refund,actor,'refund_added',p_request,signature);
  return refund.id;
end;
$$;

-- Naming the wanted state makes a retry safe. It can never undo its own change.
create function public.set_split_expense_deleted(p_user uuid,p_expense uuid,p_revision integer,p_deleted boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_actor(p_user);
  entry public.split_expenses;
begin
  if p_deleted is null then raise invalid_parameter_value; end if;
  entry := split_private.lock_expense(actor,p_expense);
  if (entry.deleted_at is not null)=p_deleted then return; end if;
  if entry.revision is distinct from p_revision then
    raise exception 'Review expense' using errcode='PT412';
  end if;
  if p_deleted then
    if exists (select 1 from public.split_expenses where original_expense_id=p_expense and deleted_at is null)
      then raise exception 'Refund exists' using errcode='PT423'; end if;
  else
    -- The people must still be members, and a refund must still fit its original.
    if not split_private.has_active_people(p_expense) or (entry.type='refund' and (
      not exists (select 1 from public.split_expenses where id=entry.original_expense_id and deleted_at is null)
      or exists (select 1 from public.split_expense_shares s
        left join split_private.refundable_shares(entry.original_expense_id) r on r.member_id=s.member_id
        where s.expense_id=p_expense and s.amount_minor>coalesce(r.remaining,0))
    )) then raise exception 'Related entries changed' using errcode='PT423'; end if;
  end if;
  update public.split_expenses set deleted_at=case when p_deleted then now() end,revision=revision+1
    where id=p_expense;
  perform split_private.record_expense_event(entry,actor,
    case when p_deleted then 'expense_deleted' else 'expense_restored' end,
    gen_random_uuid(),sha256(uuid_send(p_expense)));
end;
$$;

-- The new type column changes the result, so replace the function.
drop function public.split_friend_history(uuid,uuid,date,uuid);
create function public.split_friend_history(p_user uuid,p_friend uuid,p_date date,p_id uuid)
returns table(id uuid,title text,occurred_on date,total_minor bigint,currency text,group_name text,type text)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform split_private.check_actor(p_user);
  if not exists (select 1 from public.split_friendships
    where first_id=least(p_user,p_friend) and second_id=greatest(p_user,p_friend))
    then raise insufficient_privilege; end if;
  return query
    select e.id,e.title,e.occurred_on,e.total_minor,e.currency,
      case when l.kind='group' then l.name end,e.type
    from public.split_members a join public.split_members b on b.ledger_id=a.ledger_id
    join public.split_ledgers l on l.id=a.ledger_id
    join public.split_expenses e on e.ledger_id=l.id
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

revoke all on function split_private.lock_expense(uuid,uuid),split_private.has_active_people(uuid),
  split_private.refundable_shares(uuid),
  split_private.record_expense_event(public.split_expenses,uuid,text,uuid,bytea)
  from public,anon,authenticated;
revoke all on function public.record_split_refund(uuid,uuid,uuid,uuid,date,jsonb),
  public.set_split_expense_deleted(uuid,uuid,integer,boolean),
  public.split_friend_history(uuid,uuid,date,uuid) from public,anon,authenticated;
grant execute on function public.record_split_refund(uuid,uuid,uuid,uuid,date,jsonb),
  public.set_split_expense_deleted(uuid,uuid,integer,boolean),
  public.split_friend_history(uuid,uuid,date,uuid) to authenticated;
