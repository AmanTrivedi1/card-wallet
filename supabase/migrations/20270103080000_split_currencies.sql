-- Every expense and payment keeps its own currency. Nothing is converted.
-- Amounts are in the smallest unit of their currency. The app knows its decimals,
-- so an expense can only use a currency from the app's list.
alter table public.split_expenses drop constraint split_expenses_currency_check,
  add constraint split_expenses_currency_check check (currency in (
    'INR','USD','EUR','GBP','AED','AUD','BHD','CAD','CHF','CNY','HKD','IDR','JPY',
    'KRW','KWD','LKR','MYR','NPR','NZD','OMR','QAR','SAR','SGD','THB','VND'));
-- A payment always matches an existing balance, so it needs no list of its own.
alter table public.split_settlements drop constraint split_settlements_currency_check;

-- Same snapshot as before, with one row for each currency used in a ledger,
-- even when only a payment still uses it.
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
    ), currencies as (
      -- A payment still affects the balance after its expense is deleted.
      select ledger_id,currency from checked union select ledger_id,currency from payments
    ), ledgers as (
      select l.id,l.name,l.kind,l.revision,l.simplify_debts,
        coalesce(c.currency,l.default_currency) currency,
        (select count(*) from checked e where e.ledger_id=l.id and e.currency=c.currency)
          +(select count(*) from payments s where s.ledger_id=l.id and s.currency=c.currency) expense_count,
        coalesce((select bool_and(e.valid) from checked e
          where e.ledger_id=l.id and e.currency=c.currency),true) and not exists (
          select 1 from payments s where s.ledger_id=l.id and s.currency=c.currency and
            (not exists (select 1 from members m where m.ledger_id=l.id and m.user_id=s.sender_id)
             or not exists (select 1 from members m where m.ledger_id=l.id and m.user_id=s.recipient_id))
        ) available
      from mine l left join currencies c on c.ledger_id=l.id
    )
    select coalesce(jsonb_agg(to_jsonb(l) || jsonb_build_object(
      'members',(select jsonb_agg(jsonb_build_object(
          'id',m.user_id,'name',m.display_alias,'net',coalesce(t.net,0)) order by m.user_id)
        from members m left join totals t on t.ledger_id=m.ledger_id
          and t.currency=l.currency and t.member_id=m.user_id where m.ledger_id=l.id and (m.status='active' or exists (
            -- With simplified payments, a settled person can still link two others.
            select 1 from pairs p where p.ledger_id=l.id and p.currency=l.currency
              and p.amount<>0 and m.user_id in (p.a,p.b)))),
      'debts',coalesce((select jsonb_agg(jsonb_build_object(
          'from',case when amount>0 then a else b end,
          'to',case when amount>0 then b else a end,'amount',abs(amount)) order by a,b)
        from pairs where ledger_id=l.id and currency=l.currency and amount<>0),'[]')
    ) order by l.kind,l.name,l.id,l.currency),'[]') from ledgers l
  );
end;
$$;

-- Same as before, except that the expense chooses its currency.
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
  new_currency text := p_data->>'currency';
  amount_changed boolean;
  payers_changed boolean;
  shares_changed boolean;
  change_summary jsonb;
  rule_values jsonb;
begin
  if p_request is null or kind is null or kind not in ('purchase','iou','default') or (kind='default' and editing)
    or new_currency is null then raise invalid_parameter_value; end if;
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
    if split_private.has_left_member(expense) then
      raise exception 'Member left' using errcode='PT424'; end if;
  end if;
  if ledger.revision is distinct from p_revision then
    raise exception 'Review ledger' using errcode='PT409';
  end if;
  select array_agg(user_id) into active_ids from (
    select user_id from public.split_members where ledger_id=p_ledger and status='active'
    order by user_id for update
  ) members;
  if ledger.kind='direct' and cardinality(active_ids)<>2
    then raise insufficient_privilege; end if;
  perform split_private.check_allocation(total,method,shares,active_ids);

  if kind='default' then
    if ledger.kind<>'group' then raise insufficient_privilege; end if;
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
      amount_changed := previous.total_minor<>total or previous.currency<>new_currency;
      payers_changed := (select jsonb_object_agg(coalesce(member_id,id),amount_minor)
          from public.split_expense_payers where expense_id=expense)
        is distinct from (select jsonb_object_agg(id,paise) from jsonb_to_recordset(payments) p(id uuid,paise bigint));
      shares_changed := (select jsonb_object_agg(coalesce(member_id,id),jsonb_build_array(amount_minor,allocation_input))
          from public.split_expense_shares where expense_id=expense)
        is distinct from (select jsonb_object_agg(id,jsonb_build_array(paise,input))
          from jsonb_to_recordset(shares) s(id uuid,paise bigint,input bigint));
      -- Refunds were divided using the original amounts.
      if (amount_changed or payers_changed or shares_changed) and exists (
        select 1 from public.split_expenses where original_expense_id=expense and deleted_at is null
      ) then raise exception 'Refund exists' using errcode='PT423'; end if;
      change_summary := jsonb_strip_nulls(jsonb_build_object(
        'title',case when previous.title<>btrim(p_data->>'title') then jsonb_build_array(previous.title,btrim(p_data->>'title')) end,
        'total',case when amount_changed then jsonb_build_array(previous.total_minor,total) end,
        'currency',case when amount_changed then jsonb_build_array(previous.currency,new_currency) end,
        'date',case when previous.occurred_on<>(p_data->>'date')::date then jsonb_build_array(previous.occurred_on,p_data->>'date') end,
        'category',case when previous.category<>p_data->>'category' then jsonb_build_array(previous.category,p_data->>'category') end,
        'method',case when previous.method<>p_data->>'method' then jsonb_build_array(previous.method,p_data->>'method') end,
        'note',case when previous.note<>p_data->>'note' then true end,
        'payers',case when payers_changed then true end,
        'shares',case when shares_changed then true end));
      if change_summary='{}' then return expense; end if;
      update public.split_expenses set title=btrim(p_data->>'title'),category=p_data->>'category',
        note=p_data->>'note',occurred_on=(p_data->>'date')::date,total_minor=total,
        currency=new_currency,method=p_data->>'method',revision=revision+1 where id=expense;
      update public.split_expenses set title=btrim(p_data->>'title'),category=p_data->>'category'
        where original_expense_id=expense;
      delete from public.split_expense_payers where expense_id=expense;
      delete from public.split_expense_shares where expense_id=expense;
    else
      insert into public.split_expenses(ledger_id,creator_id,type,title,category,note,occurred_on,currency,total_minor,method)
        values(p_ledger,actor,kind,btrim(p_data->>'title'),p_data->>'category',p_data->>'note',
          (p_data->>'date')::date,new_currency,total,method) returning id into expense;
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

-- Same as before, except that a payment settles the balance of its own currency.
create or replace function public.record_settlement(p_user uuid,p_request uuid,p_ledger uuid,p_revision integer,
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
  if ledger.revision is distinct from p_revision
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

-- Same as before, with the currency of each share.
create or replace function public.split_shared_purchases(p_user uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_actor(p_user);
begin
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'source',k.source,'expense_id',e.id,'title',e.title,'currency',e.currency,
      'group_name',case when l.kind='group' then l.name end,
      'share_minor',coalesce((
        select sum(case when s.expense_id=e.id then s.amount_minor else -s.amount_minor end)
        from public.split_expense_shares s join public.split_expenses entry on entry.id=s.expense_id
        where s.member_id=actor and entry.deleted_at is null
          and (entry.id=e.id or entry.original_expense_id=e.id)
      ),0),
      'can_open',exists (select 1 from public.split_members m
        where m.ledger_id=l.id and m.user_id=actor and m.status='active')
    ))
    from public.split_purchase_links k
    join public.split_expenses e on e.id=k.expense_id
    join public.split_ledgers l on l.id=e.ledger_id
    where k.owner_id=actor and e.deleted_at is null and l.archived_at is null
  ),'[]');
end;
$$;
