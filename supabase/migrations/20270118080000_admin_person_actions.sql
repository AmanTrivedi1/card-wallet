-- Admins can block a person, log them out everywhere and delete their account.

-- Stops before changing anything if this project doesn't allow it.
do $$
begin
  if not (has_table_privilege('auth.users','select') and has_table_privilege('auth.users','update')
    and has_table_privilege('auth.users','delete') and has_table_privilege('auth.sessions','select')
    and has_table_privilege('auth.sessions','delete') and has_table_privilege('auth.identities','delete')
    and has_table_privilege('auth.one_time_tokens','delete')) then
    raise exception 'This role can’t manage accounts. Nothing was changed.';
  end if;
end;
$$;

create table split_private.blocked_people (
  user_id uuid primary key references auth.users(id) on delete cascade,
  blocked_at timestamptz not null default now()
);
alter table split_private.blocked_people enable row level security;
revoke all on split_private.blocked_people from public,anon,authenticated;

alter table split_private.admin_actions
  drop constraint admin_actions_action_check,
  add check (action in ('message_sent','blocked','unblocked','logged_out','deleted')),
  alter column reached drop not null;

-- Runs before every API request. A login token works until it expires, so a removed session is checked here too.
-- The app reads these two statuses. No other function may use them.
create function public.check_request() returns void
language plpgsql stable security definer set search_path = '' as $$
declare
  person uuid := auth.uid();
begin
  if person is null then return; end if;
  if not exists (select 1 from auth.sessions
    where id=(auth.jwt()->>'session_id')::uuid and user_id=person) then
    raise exception 'Logged out' using errcode='PT401';
  end if;
  if exists (select 1 from split_private.blocked_people where user_id=person) then
    raise exception 'Access paused' using errcode='PT451';
  end if;
end;
$$;

create or replace view split_private.admin_people as
  select p.id,p.full_name,u.email::text as email,p.created_at as joined_at,
    v.app_version,v.last_seen_at,
    coalesce(split_private.version_key(v.app_version,v.build_number)<newest.version,false) as is_old_version,
    exists (select 1 from public.push_devices d where d.user_id=p.id) as has_notifications,
    exists (select 1 from split_private.blocked_people b where b.user_id=p.id) as is_blocked,
    exists (select 1 from split_private.admins a where a.user_id=p.id) as is_admin
  from public.profiles p
    join auth.users u on u.id=p.id and u.deleted_at is null
    left join lateral (select i.app_version,i.build_number,i.last_seen_at
      from public.user_app_versions i where i.user_id=p.id
      order by i.last_seen_at desc,i.installation_id limit 1) v on true
    cross join (select max(split_private.version_key(app_version,build_number)) as version
      from public.user_app_versions) newest;

-- Friends' balances need everyone in an expense. So a person with shared expenses becomes an empty "Deleted user",
-- and anyone else is removed completely.
create function split_private.erase_person(person uuid) returns void
language plpgsql set search_path = '' as $$
declare
  label constant text := 'Deleted user';
  target record;
begin
  delete from public.split_ledgers g
    where exists (select 1 from public.split_members m where m.ledger_id=g.id and m.user_id=person)
      and (not exists (select 1 from public.split_members m
          where m.ledger_id=g.id and m.user_id<>person and m.status='active')
        or g.kind<>'group' and not exists (select 1 from public.split_expenses e where e.ledger_id=g.id)
          and not exists (select 1 from public.split_settlements s where s.ledger_id=g.id));
  if not exists (select 1 from public.split_members where user_id=person) then
    delete from auth.users where id=person;
    return;
  end if;

  update public.profiles set full_name=label where id=person;
  for target in select r.expense_id from public.split_recurring r
    where exists (select 1 from public.split_expense_payers p where p.expense_id=r.expense_id and p.member_id=person)
      or exists (select 1 from public.split_expense_shares s where s.expense_id=r.expense_id and s.member_id=person)
    order by r.series_id
  loop perform split_private.stop_repeat(target.expense_id,person); end loop;
  update public.split_members set display_alias=label where user_id=person;
  update public.split_activity set actor_alias=label where actor_id=person;
  update public.split_activity set subject_alias=label where subject_id=person;
  update public.split_comments set author_alias=label where author_id=person;
  delete from public.split_invitations where recipient_digest=split_private.email_key(person);

  -- Every table that belongs to a person, including ones added later.
  for target in select c.conrelid::regclass as owned,a.attname as owner
    from pg_catalog.pg_constraint c
      join pg_catalog.pg_class t on t.oid=c.conrelid
      join pg_catalog.pg_attribute a on a.attrelid=c.conrelid and a.attnum=c.conkey[1]
    where c.contype='f' and c.confrelid='auth.users'::regclass and c.confdeltype='c'
      and t.relnamespace in ('public'::regnamespace,'split_private'::regnamespace)
      and c.conrelid not in ('public.profiles'::regclass,'public.split_members'::regclass,
        'public.split_friendships'::regclass)
  loop execute format('delete from %s where %I=$1',target.owned,target.owner) using person; end loop;

  delete from auth.sessions where user_id=person;
  delete from auth.identities where user_id=person;
  delete from auth.one_time_tokens where user_id=person;
  update auth.users set email=null,phone=null,encrypted_password=null,
    email_change='',phone_change='',confirmation_token='',recovery_token='',
    email_change_token_new='',email_change_token_current='',phone_change_token='',reauthentication_token='',
    raw_user_meta_data='{}',raw_app_meta_data='{}',deleted_at=now()
    where id=person;
end;
$$;

-- Nobody can use this on an admin, so an admin can't lock themselves out.
create function public.manage_admin_person(p_user uuid,p_request_id uuid,p_person uuid,p_action text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_admin(p_user);
  content jsonb := jsonb_build_object('person',p_person);
begin
  if p_request_id is null or p_person is null
    or p_action is null or p_action not in ('blocked','unblocked','logged_out','deleted') then
    raise invalid_parameter_value;
  end if;
  if exists (select 1 from split_private.admins where user_id=p_person) then
    raise insufficient_privilege;
  end if;

  insert into split_private.admin_actions(id,admin_id,action,details)
    values(p_request_id,actor,p_action,content) on conflict (id) do nothing;
  if not found then
    if not exists (select 1 from split_private.admin_actions
      where id=p_request_id and admin_id=actor and action=p_action and details=content) then
      raise sqlstate 'PT409';
    end if;
    return;
  end if;
  perform 1 from auth.users where id=p_person and deleted_at is null for update;
  if not found then raise sqlstate 'PT409'; end if;

  if p_action='blocked' then
    insert into split_private.blocked_people(user_id) values(p_person) on conflict (user_id) do nothing;
    -- Stops notifications. The app registers the phone again after they are unblocked.
    delete from public.push_devices where user_id=p_person;
  elsif p_action='unblocked' then
    delete from split_private.blocked_people where user_id=p_person;
  elsif p_action='logged_out' then
    delete from auth.sessions where user_id=p_person;
  else
    perform split_private.erase_person(p_person);
  end if;
end;
$$;

revoke all on function public.check_request(),split_private.erase_person(uuid),
  public.manage_admin_person(uuid,uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.check_request() to anon,authenticated,service_role;
grant execute on function public.manage_admin_person(uuid,uuid,uuid,text) to authenticated;

alter role authenticator set pgrst.db_pre_request = 'public.check_request';
notify pgrst, 'reload config';
