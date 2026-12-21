-- Expense snapshots are readable only through active membership in the ledger.
alter table public.split_ledgers add column default_split jsonb;

create table public.split_expenses (
  id uuid primary key default gen_random_uuid(),
  ledger_id uuid not null references public.split_ledgers on delete cascade,
  creator_id uuid references auth.users on delete set null,
  type text not null check (type in ('purchase','iou')),
  title text not null check (char_length(title) between 1 and 120 and title ~ '[^[:space:]]'),
  category text not null check (category in ('dining','groceries','transport','accommodation','shopping','entertainment','utilities','other')),
  note text not null check (char_length(note)<=500),
  occurred_on date not null check (occurred_on between date '0001-01-01' and date '9999-12-31'),
  currency text not null check (currency='INR'),
  total_minor bigint not null check (total_minor between 1 and 100000000000),
  method text not null check (method in ('equal','exact','percent','shares','adjust')),
  revision integer not null default 1,
  created_at timestamptz not null default now()
);
create index split_expense_history on public.split_expenses(ledger_id,occurred_on desc,id desc);

-- Nullable identities keep historical amounts intact after account deletion.
create table public.split_expense_payers (
  id uuid primary key default gen_random_uuid(),
  expense_id uuid not null references public.split_expenses on delete cascade,
  member_id uuid references auth.users on delete set null,
  amount_minor bigint not null check (amount_minor>0),
  unique(expense_id,member_id)
);
create table public.split_expense_shares (
  id uuid primary key default gen_random_uuid(),
  expense_id uuid not null references public.split_expenses on delete cascade,
  member_id uuid references auth.users on delete set null,
  amount_minor bigint not null check (amount_minor>=0),
  allocation_input bigint not null check (allocation_input>=0),
  unique(expense_id,member_id)
);
alter table public.split_activity
  add column expense_id uuid references public.split_expenses on delete cascade,
  drop constraint split_activity_event_type_check,
  add check (event_type in ('created','edited','invited','revoked','joined','declined','expense_added','default_changed'));
grant select (expense_id) on public.split_activity to authenticated;

alter table public.split_expenses enable row level security;
alter table public.split_expense_payers enable row level security;
alter table public.split_expense_shares enable row level security;
revoke all on public.split_expenses,public.split_expense_payers,public.split_expense_shares from public,anon,authenticated;
grant select on public.split_expenses,public.split_expense_payers,public.split_expense_shares to authenticated;
create policy member_expenses on public.split_expenses for select to authenticated
  using (exists (select 1 from public.split_ledgers l where l.id=ledger_id));
create policy member_payments on public.split_expense_payers for select to authenticated
  using (exists (select 1 from public.split_expenses e where e.id=expense_id));
create policy member_shares on public.split_expense_shares for select to authenticated
  using (exists (select 1 from public.split_expenses e where e.id=expense_id));

-- Do not keep deleted identities in a reusable rule.
create function split_private.clear_deleted_member_rule() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  update public.split_ledgers set default_split=null
  where id=old.ledger_id and default_split->'values' ? old.user_id::text;
  return old;
end;
$$;
create trigger clear_deleted_member_rule after delete on public.split_members
  for each row execute function split_private.clear_deleted_member_rule();

-- Verify the preview independently. Inputs are paise, basis points or whole weights.
create function split_private.check_allocation(total bigint, method text, items jsonb, active_ids uuid[])
returns void language plpgsql set search_path='' as $$
declare
  n integer := jsonb_array_length(items);
  input_sum numeric;
  pool numeric;
  denominator numeric;
begin
  if n is null or n=0 or n>cardinality(active_ids)
     or method is null or method not in ('equal','exact','percent','shares','adjust')
     or total is null or total not between 1 and 100000000000 then
    raise invalid_parameter_value;
  end if;

  select sum(input) into input_sum
  from jsonb_to_recordset(items) s(id uuid,input bigint,paise bigint)
  having count(distinct id)=n and sum(paise)=total
    and bool_and(id=any(active_ids) and input is not null and input between 0 and 100000000000
      and paise is not null and paise between 0 and total
      and case method when 'exact' then input=paise when 'equal' then input=1
          when 'shares' then input<=10000 else true end);
  if not found or (method='percent' and input_sum<>10000)
    or (method='shares' and input_sum=0) or (method='adjust' and input_sum>total) then
    raise invalid_parameter_value;
  end if;
  if method='exact' then return; end if;

  pool := case when method='adjust' then total-input_sum else total end;
  denominator := case when method='adjust' then n else input_sum end;
  if exists (
    with quotas as (
      select id,paise,case when method='adjust' then input else 0 end as extra,
        pool * case when method='adjust' then 1 else input end as numerator
      from jsonb_to_recordset(items) s(id uuid,input bigint,paise bigint)
    ), ranked as (
      select *,div(numerator,denominator) as base,
        row_number() over(order by mod(numerator,denominator) desc,id) as position
      from quotas
    )
    select 1 from ranked where paise <> extra + base +
      case when position<=pool-(select sum(base) from ranked) then 1 else 0 end
  ) then raise invalid_parameter_value; end if;
end;
$$;

-- A rule and an expense use the same revision, validation and retry protocol.
create function public.save_split_expense(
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
  expense uuid;
  rule_values jsonb;
begin
  if p_request is null or kind is null or kind not in ('purchase','iou','default')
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
    insert into public.split_expenses(ledger_id,creator_id,type,title,category,note,occurred_on,currency,total_minor,method)
      values(p_ledger,actor,kind,btrim(p_data->>'title'),p_data->>'category',p_data->>'note',
        (p_data->>'date')::date,'INR',total,method) returning id into expense;
    insert into public.split_expense_payers(expense_id,member_id,amount_minor)
      select expense,id,paise from jsonb_to_recordset(payments) p(id uuid,paise bigint);
    insert into public.split_expense_shares(expense_id,member_id,amount_minor,allocation_input)
      select expense,id,paise,input from jsonb_to_recordset(shares) s(id uuid,paise bigint,input bigint);
  end if;
  update public.split_ledgers set revision=revision+1 where id=p_ledger;
  insert into public.split_activity(ledger_id,actor_id,request_id,fingerprint,event_type,revision,expense_id)
    values(p_ledger,actor,p_request,fingerprint_value,
      case when kind='default' then 'default_changed' else 'expense_added' end,ledger.revision+1,expense);
  return coalesce(expense,p_ledger);
end;
$$;
revoke all on function public.save_split_expense(uuid,uuid,uuid,integer,jsonb) from public,anon,authenticated;
grant execute on function public.save_split_expense(uuid,uuid,uuid,integer,jsonb) to authenticated;
