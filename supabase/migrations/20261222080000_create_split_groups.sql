-- Phase 2 has a single owner. Revisit deletion before allowing shared membership.
create table public.split_ledgers (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references auth.users(id) on delete cascade,
  kind text not null default 'group' check (kind = 'group'),
  name text not null check (name = btrim(name) and char_length(name) between 1 and 60 and name ~ '[^[:space:]]'),
  group_type text not null check (group_type in ('trip','home','couple','other')),
  default_currency text not null default 'INR' check (default_currency = 'INR'),
  start_date date,
  end_date date,
  revision integer not null default 1 check (revision > 0),
  created_at timestamptz not null default now(),
  archived_at timestamptz,
  check ((start_date is null and end_date is null) or
    (group_type = 'trip' and start_date is not null and end_date is not null
     and start_date >= date '0001-01-01' and end_date <= date '9999-12-31' and start_date <= end_date))
);
create index split_ledgers_creator on public.split_ledgers (creator_id, id);

create table public.split_members (
  ledger_id uuid not null references public.split_ledgers(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role = 'owner'),
  status text not null default 'active' check (status in ('active','left')),
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  display_alias text,
  primary key (ledger_id, user_id)
);
create index split_members_user on public.split_members (user_id, status);

-- Each successful write has one event. Its unique request key also handles retries.
create table public.split_activity (
  id uuid primary key default gen_random_uuid(),
  ledger_id uuid not null references public.split_ledgers(id) on delete cascade,
  actor_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid not null,
  fingerprint bytea not null,
  event_type text not null check (event_type in ('created','edited')),
  revision integer not null,
  created_at timestamptz not null default now(),
  unique (actor_id, request_id),
  unique (ledger_id, revision)
);
create index split_activity_recent on public.split_activity (actor_id, created_at desc, id);

alter table public.split_ledgers enable row level security;
alter table public.split_members enable row level security;
alter table public.split_activity enable row level security;

revoke all on public.split_ledgers, public.split_members, public.split_activity from public, anon, authenticated;
grant select on public.split_ledgers, public.split_members to authenticated;
grant select (id, ledger_id, actor_id, event_type, revision, created_at) on public.split_activity to authenticated;

create policy read_own_membership on public.split_members for select to authenticated
  using (user_id = (select auth.uid()) and status = 'active');

create policy read_owned_groups on public.split_ledgers for select to authenticated
  using (creator_id = (select auth.uid()) and exists (
    select 1 from public.split_members m where m.ledger_id = split_ledgers.id
      and m.user_id = (select auth.uid()) and m.role = 'owner' and m.status = 'active'
  ));

create policy read_group_history on public.split_activity for select to authenticated
  using (exists (select 1 from public.split_ledgers g where g.id = split_activity.ledger_id));

-- No direct client writes. Identity comes from the JWT. The expected user guards
-- against submitting a form opened under a previous session.
create function public.save_split_group(
  p_expected_user uuid, p_request_id uuid, p_group_id uuid, p_revision integer,
  p_name text, p_type text, p_start date, p_end date
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  target uuid := p_group_id;
  current_revision integer;
  prior public.split_activity%rowtype;
  digest bytea;
begin
  if actor is null or actor is distinct from p_expected_user then
    raise insufficient_privilege;
  end if;
  if p_request_id is null or (target is null) <> (p_revision is null) then
    raise invalid_parameter_value;
  end if;

  digest := sha256(convert_to(jsonb_build_array(target,p_revision,p_name,p_type,p_start,p_end)::text,'UTF8'));
  perform pg_advisory_xact_lock(hashtextextended(actor::text || p_request_id::text, 0));

  if target is not null then
    select g.revision into current_revision from public.split_ledgers g
    join public.split_members m on m.ledger_id = g.id
    where g.id = target and g.creator_id = actor and g.archived_at is null
      and m.user_id = actor and m.role = 'owner' and m.status = 'active'
    for update of g, m;
    if not found then raise insufficient_privilege; end if;
  end if;

  select * into prior from public.split_activity where actor_id = actor and request_id = p_request_id;
  if found then
    if prior.fingerprint <> digest then raise unique_violation; end if;
    if not exists (select 1 from public.split_members where ledger_id = prior.ledger_id
      and user_id = actor and status = 'active' and role = 'owner') then
      raise insufficient_privilege;
    end if;
    return prior.ledger_id;
  end if;

  if target is null then
    insert into public.split_ledgers (creator_id, name, group_type, start_date, end_date)
    values (actor, p_name, p_type, p_start, p_end) returning id, revision into target, current_revision;
    insert into public.split_members (ledger_id, user_id) values (target, actor);
  else
    if current_revision <> p_revision then
      raise exception 'Revision conflict' using errcode = 'PT409';
    end if;
    update public.split_ledgers set name = p_name, group_type = p_type,
      start_date = p_start, end_date = p_end, revision = revision + 1
    where id = target returning revision into current_revision;
  end if;

  insert into public.split_activity (ledger_id, actor_id, request_id, fingerprint, event_type, revision)
  values (target, actor, p_request_id, digest, case when p_group_id is null then 'created' else 'edited' end, current_revision);
  return target;
end;
$$;

revoke all on function public.save_split_group(uuid,uuid,uuid,integer,text,text,date,date) from public, anon, authenticated;
grant execute on function public.save_split_group(uuid,uuid,uuid,integer,text,text,date,date) to authenticated;
