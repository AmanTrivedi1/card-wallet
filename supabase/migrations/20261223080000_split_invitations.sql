-- Shared groups retain their history if the creator deletes their account.
alter table public.split_ledgers
  drop constraint split_ledgers_creator_id_fkey,
  alter column creator_id drop not null,
  add foreign key (creator_id) references auth.users(id) on delete set null,
  drop constraint split_ledgers_kind_check,
  add check (kind in ('group','direct'));
alter table public.split_members drop constraint split_members_role_check,
  add check (role in ('owner','member'));
alter table public.split_activity
  drop constraint split_activity_actor_id_fkey,
  alter column actor_id drop not null,
  add foreign key (actor_id) references auth.users(id) on delete set null,
  drop constraint split_activity_event_type_check,
  add check (event_type in ('created','edited','invited','revoked','joined','declined')),
  add column actor_alias text;
grant select (actor_alias) on public.split_activity to authenticated;

drop policy read_owned_groups on public.split_ledgers;
create policy read_joined_ledgers on public.split_ledgers for select to authenticated
  using (exists (select 1 from public.split_members m
    where m.ledger_id = split_ledgers.id and m.user_id = (select auth.uid()) and m.status = 'active'));

create table public.split_invitations (
  id uuid primary key default gen_random_uuid(),
  inviter_id uuid not null references auth.users(id) on delete cascade,
  ledger_id uuid references public.split_ledgers(id) on delete cascade,
  token_digest bytea unique not null,
  recipient_digest bytea not null,
  label text not null check (char_length(label) between 1 and 60),
  status text not null default 'pending' check (status in ('pending','accepted','declined','revoked')),
  accepted_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days'
);
create index split_inbox on public.split_invitations(recipient_digest,expires_at) where status='pending';
create index split_outbox on public.split_invitations(inviter_id,created_at desc);
create index split_invite_ledger on public.split_invitations(ledger_id);

create table public.split_friendships (
  first_id uuid not null references auth.users(id) on delete cascade,
  second_id uuid not null references auth.users(id) on delete cascade,
  ledger_id uuid not null unique references public.split_ledgers(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(first_id,second_id),
  check (first_id < second_id)
);

-- Blocking prevents new invitations without erasing prior records.
create table public.split_blocks (
  user_id uuid not null references auth.users(id) on delete cascade,
  blocked_id uuid not null references auth.users(id) on delete cascade,
  primary key(user_id,blocked_id),
  check (user_id <> blocked_id)
);

-- Only the scoped RPCs below may inspect these rows, even for authenticated clients.
alter table public.split_invitations enable row level security;
alter table public.split_friendships enable row level security;
alter table public.split_blocks enable row level security;
revoke all on public.split_invitations, public.split_friendships, public.split_blocks from public, anon, authenticated;

create schema split_private;
revoke all on schema split_private from public, anon, authenticated;

create function split_private.alias_for(person uuid) returns text
language sql stable set search_path = '' as $$
  select coalesce((select left(nullif(btrim(full_name),''),60) from public.profiles where id=person),'Member')
$$;

create function split_private.email_key(person uuid) returns bytea
language sql stable set search_path = '' as $$
  select sha256(convert_to(lower(btrim(email)),'UTF8')) from auth.users
    where id=person and email_confirmed_at is not null and email <> ''
$$;

create function split_private.check_actor(expected uuid) returns uuid
language plpgsql stable set search_path = '' as $$
begin
  if auth.uid() is null or auth.uid() is distinct from expected then raise insufficient_privilege; end if;
  return auth.uid();
end;
$$;

update public.split_members set display_alias = split_private.alias_for(user_id);
update public.split_activity set actor_alias = split_private.alias_for(actor_id);

create function split_private.stamp_alias() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name='split_members' then
    new.display_alias := split_private.alias_for(new.user_id);
  elsif new.event_type <> 'declined' then
    new.actor_alias := split_private.alias_for(new.actor_id);
  end if;
  return new;
end;
$$;
create trigger member_alias before insert on public.split_members for each row execute function split_private.stamp_alias();
create trigger activity_alias before insert on public.split_activity for each row execute function split_private.stamp_alias();

create function split_private.remove_account() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.split_ledgers g where exists
    (select 1 from public.split_members m where m.ledger_id=g.id and m.user_id=old.id)
    and not exists (select 1 from public.split_members m where m.ledger_id=g.id and m.user_id<>old.id and m.status='active');
  update public.split_activity set actor_alias=null where actor_id=old.id;
  delete from public.split_invitations where recipient_digest=sha256(convert_to(lower(btrim(old.email)),'UTF8'));
  return old;
end;
$$;
create trigger split_account_cleanup before delete on auth.users for each row execute function split_private.remove_account();

create function split_private.record_event(target uuid, actor uuid, event text) returns void
language plpgsql set search_path = '' as $$
declare
  next_revision integer;
begin
  update public.split_ledgers set revision=revision+1 where id=target returning revision into next_revision;
  insert into public.split_activity(ledger_id,actor_id,request_id,fingerprint,event_type,revision)
    values(target,actor,gen_random_uuid(),sha256(convert_to(event,'UTF8')),event,next_revision);
end;
$$;

create function public.split_members_for(p_user uuid,p_group uuid)
returns table(user_id uuid,display_alias text,role text,joined_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform split_private.check_actor(p_user);
  if not exists (select 1 from public.split_members m where m.ledger_id=p_group and m.user_id=p_user and m.status='active')
    then raise insufficient_privilege; end if;
  return query select m.user_id,m.display_alias,m.role,m.joined_at from public.split_members m
    where m.ledger_id=p_group and m.status='active' order by m.role desc,m.joined_at;
end;
$$;

-- Never look up a supplied address. The same response is returned for unregistered recipients.
create function public.issue_split_invite(p_user uuid,p_group uuid,p_label text,p_email text,p_token text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_actor(p_user);
  recipient bytea := sha256(convert_to(lower(btrim(p_email)),'UTF8'));
  digest bytea := sha256(convert_to(p_token,'UTF8'));
  prior public.split_invitations%rowtype;
  result uuid;
begin
  if p_token is null or p_token !~ '^[a-f0-9]{64}$' or p_email is null or length(p_email)>254
    or btrim(p_email) !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
    or recipient=split_private.email_key(actor) or btrim(p_label)='' or p_label is null
    then raise invalid_parameter_value; end if;
  perform pg_advisory_xact_lock(hashtextextended(actor::text,1));
  if p_group is not null then
    perform 1 from public.split_ledgers g join public.split_members m on g.id=m.ledger_id
      where g.id=p_group and g.creator_id=actor and g.kind='group' and g.archived_at is null
        and m.user_id=actor and m.role='owner' and m.status='active' for update of g;
    if not found then raise insufficient_privilege; end if;
  end if;
  select * into prior from public.split_invitations where token_digest=digest;
  if found then
    if prior.inviter_id=actor and prior.ledger_id is not distinct from p_group and prior.recipient_digest=recipient
       and prior.label=btrim(p_label) and prior.status='pending' and prior.expires_at>now() then return prior.id; end if;
    raise unique_violation;
  end if;
  if (select count(*) from public.split_invitations where inviter_id=actor and created_at>now()-interval '1 hour')>=50
    then raise exception 'Invite limit' using errcode='PT429'; end if;
  insert into public.split_invitations(inviter_id,ledger_id,token_digest,recipient_digest,label)
    values(actor,p_group,digest,recipient,btrim(p_label)) returning id into result;
  if p_group is not null then perform split_private.record_event(p_group,actor,'invited'); end if;
  return result;
end;
$$;

create function public.revoke_split_invite(p_user uuid,p_id uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_actor(p_user);
  item public.split_invitations%rowtype;
begin
  select * into item from public.split_invitations where id=p_id and inviter_id=actor for update;
  if not found then raise insufficient_privilege; end if;
  if item.status <> 'pending' then return item.status; end if;
  update public.split_invitations set status='revoked' where id=p_id;
  if item.ledger_id is not null then perform split_private.record_event(item.ledger_id,actor,'revoked'); end if;
  return 'revoked';
end;
$$;

create function public.respond_split_invite(p_user uuid,p_id uuid,p_token text,p_action text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_actor(p_user);
  item public.split_invitations%rowtype;
  target public.split_ledgers%rowtype;
  a uuid;
  b uuid;
  direct_id uuid;
begin
  if p_action is null or p_action not in ('review','accept','decline','block') or (p_id is null) = (p_token is null)
    then raise invalid_parameter_value; end if;
  -- Lock before checking the state so simultaneous accept/revoke requests cannot both win.
  select * into item from public.split_invitations
    where id=p_id or token_digest=sha256(convert_to(p_token,'UTF8')) for update;
  if not found then return jsonb_build_object('status','invalid'); end if;
  if item.recipient_digest is distinct from split_private.email_key(actor) or item.inviter_id=actor
    then return jsonb_build_object('status','wrong_recipient'); end if;
  if item.status<>'pending' then return jsonb_build_object('status',item.status); end if;
  if item.expires_at<=clock_timestamp() then return jsonb_build_object('status','expired'); end if;
  a := least(actor,item.inviter_id);
  b := greatest(actor,item.inviter_id);
  perform pg_advisory_xact_lock(hashtextextended(a::text||b::text,2));
  if exists(select 1 from public.split_blocks where user_id=actor and blocked_id=item.inviter_id)
    then return jsonb_build_object('status','blocked'); end if;

  if item.ledger_id is not null then
    select * into target from public.split_ledgers where id=item.ledger_id and creator_id=item.inviter_id
      and kind='group' and archived_at is null for update;
    if not found or not exists(select 1 from public.split_members where ledger_id=item.ledger_id
        and user_id=item.inviter_id and status='active' and role='owner')
      then return jsonb_build_object('status','invalid'); end if;
    if exists(select 1 from public.split_members where ledger_id=item.ledger_id and user_id=actor)
      then return jsonb_build_object('status','already_joined'); end if;
  end if;

  if p_action='block' then
    insert into public.split_blocks values(actor,item.inviter_id) on conflict do nothing;
  end if;
  if p_action in ('decline','block') then
    update public.split_invitations set status='declined' where id=item.id;
    if target.id is not null then perform split_private.record_event(target.id,null,'declined'); end if;
    return jsonb_build_object('status',case when p_action='block' then 'blocked' else 'declined' end);
  end if;
  if target.id is null and exists(select 1 from public.split_friendships where first_id=a and second_id=b)
    then return jsonb_build_object('status','already_joined'); end if;
  if p_action='review' then
    return jsonb_build_object('status','pending','inviter',split_private.alias_for(item.inviter_id),
      'identity',split_private.alias_for(actor),'group_name',target.name,'group_type',target.group_type);
  end if;

  if target.id is not null then
    insert into public.split_members(ledger_id,user_id,role) values(target.id,actor,'member');
    perform split_private.record_event(target.id,actor,'joined');
  else
    insert into public.split_ledgers(kind,name,group_type) values('direct','Direct','other') returning id into direct_id;
    insert into public.split_members(ledger_id,user_id,role) values(direct_id,a,'member'),(direct_id,b,'member');
    insert into public.split_friendships(first_id,second_id,ledger_id) values(a,b,direct_id);
  end if;
  update public.split_invitations set status='accepted',accepted_by=actor where id=item.id;
  return jsonb_build_object('status','accepted','group_id',target.id);
end;
$$;

-- Personal inbox, sent requests, friendships and blocks. No email or token is returned.
create function public.split_connections(p_user uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_actor(p_user);
  recipient bytea := split_private.email_key(actor);
begin
  return jsonb_build_object(
    'incoming',coalesce((select jsonb_agg(jsonb_build_object('id',i.id,'name',split_private.alias_for(i.inviter_id),
      'group_name',g.name,'expires_at',i.expires_at) order by i.created_at desc)
      from public.split_invitations i left join public.split_ledgers g on g.id=i.ledger_id
      where i.recipient_digest=recipient and i.status='pending' and i.expires_at>now()
        and not exists(select 1 from public.split_blocks where user_id=actor and blocked_id=i.inviter_id)
        and not exists(select 1 from public.split_members where ledger_id=i.ledger_id and user_id=actor)
        and (i.ledger_id is not null or not exists(select 1 from public.split_friendships
          where first_id=least(actor,i.inviter_id) and second_id=greatest(actor,i.inviter_id)))),'[]'),
    'outgoing',coalesce((select jsonb_agg(jsonb_build_object('id',i.id,'name',i.label,'group_name',g.name,
      'expires_at',i.expires_at) order by i.created_at desc)
      from public.split_invitations i left join public.split_ledgers g on g.id=i.ledger_id
      where i.inviter_id=actor and i.status='pending' and i.expires_at>now()),'[]'),
    'friends',coalesce((select jsonb_agg(jsonb_build_object('id',m.user_id,'name',m.display_alias,'ledger_id',f.ledger_id)
      order by m.display_alias) from public.split_friendships f join public.split_members m
      on f.ledger_id=m.ledger_id and m.user_id<>actor where actor in (f.first_id,f.second_id)),'[]'),
    'blocked',coalesce((select jsonb_agg(jsonb_build_object('id',blocked_id,'name',split_private.alias_for(blocked_id)))
      from public.split_blocks where user_id=actor),'[]')
  );
end;
$$;

create function public.set_split_block(p_user uuid,p_other uuid,p_block boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_actor(p_user);
  a uuid := least(actor,p_other);
  b uuid := greatest(actor,p_other);
begin
  perform pg_advisory_xact_lock(hashtextextended(a::text||b::text,2));
  if p_block then
    if not exists(select 1 from public.split_friendships where first_id=a and second_id=b)
      then raise insufficient_privilege; end if;
    insert into public.split_blocks values(actor,p_other) on conflict do nothing;
  else
    delete from public.split_blocks where user_id=actor and blocked_id=p_other;
  end if;
end;
$$;

revoke all on all functions in schema split_private from public, anon, authenticated;
revoke all on function public.split_members_for(uuid,uuid), public.issue_split_invite(uuid,uuid,text,text,text),
  public.revoke_split_invite(uuid,uuid), public.respond_split_invite(uuid,uuid,text,text),
  public.split_connections(uuid), public.set_split_block(uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function public.split_members_for(uuid,uuid), public.issue_split_invite(uuid,uuid,text,text,text),
  public.revoke_split_invite(uuid,uuid), public.respond_split_invite(uuid,uuid,text,text),
  public.split_connections(uuid), public.set_split_block(uuid,uuid,boolean) to authenticated;
