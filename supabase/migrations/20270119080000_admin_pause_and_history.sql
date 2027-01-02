-- Admins can pause the app for everyone else, and read what was done in the admin area.

-- One row. To open the app again without the app: update split_private.app_state set is_paused=false;
create table split_private.app_state (
  id boolean primary key default true check (id),
  is_paused boolean not null default false
);
insert into split_private.app_state default values;
alter table split_private.app_state enable row level security;
revoke all on split_private.app_state from public,anon,authenticated;

alter table split_private.admin_actions
  drop constraint admin_actions_action_check,
  add constraint admin_actions_action_check check (action in
    ('message_sent','blocked','unblocked','logged_out','deleted','paused','resumed'));
create index admin_actions_newest on split_private.admin_actions(created_at desc,id desc);

-- A paused app answers 418. No server sends it by itself, so an outage never looks like a pause.
create or replace function public.check_request() returns void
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
  if exists (select 1 from split_private.app_state where is_paused)
    and not exists (select 1 from split_private.admins where user_id=person) then
    raise exception 'App paused' using errcode='PT418';
  end if;
end;
$$;

create or replace function public.read_admin_summary(p_user uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform split_private.check_admin(p_user);
  return (select jsonb_build_object(
      'people',count(*),
      'openedThisWeek',count(*) filter (where last_seen_at>now()-interval '7 days'),
      'onNewest',count(*) filter (where app_version is not null and not is_old_version),
      'notificationsOn',count(*) filter (where has_notifications),
      'oldVersions',count(*) filter (where is_old_version),
      'oldVersionsReached',count(*) filter (where is_old_version and has_notifications),
      'isPaused',(select is_paused from split_private.app_state))
    from split_private.admin_people);
end;
$$;

create function public.set_app_paused(p_user uuid,p_request_id uuid,p_paused boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_admin(p_user);
  next_action text := case when p_paused then 'paused' else 'resumed' end;
  earlier split_private.admin_actions;
begin
  if p_request_id is null or p_paused is null then raise invalid_parameter_value; end if;
  perform 1 from split_private.app_state for update;
  select * into earlier from split_private.admin_actions where id=p_request_id;
  if found then
    if earlier.admin_id is distinct from actor or earlier.action<>next_action then
      raise sqlstate 'PT409';
    end if;
    return;
  end if;
  update split_private.app_state set is_paused=p_paused where is_paused<>p_paused;
  if found then
    insert into split_private.admin_actions(id,admin_id,action,details)
      values(p_request_id,actor,next_action,'{}');
  end if;
end;
$$;

-- Newest first. A deleted person has no name here.
create function public.read_admin_history(
  p_user uuid,p_before timestamptz,p_id_before uuid,p_limit integer
) returns table(id uuid,action text,person_name text,title text,reached integer,created_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform split_private.check_admin(p_user);
  if p_limit is null or p_limit not between 1 and 100 then raise invalid_parameter_value; end if;
  return query
    select h.id,h.action,coalesce(nullif(p.full_name,''),u.email::text),h.details->>'title',h.reached,h.created_at
      from split_private.admin_actions h
        left join auth.users u on u.id=(h.details->>'person')::uuid and u.deleted_at is null
        left join public.profiles p on p.id=u.id
      where p_before is null or (h.created_at,h.id)<(p_before,p_id_before)
      order by h.created_at desc,h.id desc
      limit p_limit;
end;
$$;

revoke all on function public.set_app_paused(uuid,uuid,boolean),
  public.read_admin_history(uuid,timestamptz,uuid,integer) from public,anon,authenticated;
grant execute on function public.set_app_paused(uuid,uuid,boolean),
  public.read_admin_history(uuid,timestamptz,uuid,integer) to authenticated;
