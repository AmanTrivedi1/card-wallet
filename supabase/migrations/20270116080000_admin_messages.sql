-- Admins can see who uses the app and send everyone a notification. They never see cards, statements or expenses.
create table split_private.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

-- What admins did, kept after their account is gone. The ID is the app's request ID.
create table split_private.admin_actions (
  id uuid primary key,
  admin_id uuid references auth.users(id) on delete set null,
  action text not null check (action in ('message_sent')),
  details jsonb not null,
  reached integer not null check (reached>=0),
  created_at timestamptz not null default now()
);
create index admin_actions_admin on split_private.admin_actions(admin_id);

alter table split_private.admins enable row level security;
alter table split_private.admin_actions enable row level security;
revoke all on split_private.admins,split_private.admin_actions from public,anon,authenticated;

create function split_private.check_admin(p_user uuid) returns uuid
language plpgsql stable set search_path = '' as $$
declare
  actor uuid := split_private.check_actor(p_user);
begin
  if not exists (select 1 from split_private.admins where user_id=actor) then
    raise insufficient_privilege;
  end if;
  return actor;
end;
$$;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from split_private.admins where user_id=auth.uid());
$$;

create function public.read_admin_people(p_user uuid) returns table (
  id uuid,
  full_name text,
  email text,
  joined_at timestamptz,
  app_version text,
  build_number text,
  last_seen_at timestamptz,
  has_notifications boolean
)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform split_private.check_admin(p_user);
  return query
    select u.id,p.full_name,u.email::text,u.created_at,v.app_version,v.build_number,v.last_seen_at,
      exists (select 1 from public.push_devices d where d.user_id=u.id)
    from auth.users u
      left join public.profiles p on p.id=u.id
      left join lateral (select i.app_version,i.build_number,i.last_seen_at
        from public.user_app_versions i where i.user_id=u.id
        order by i.last_seen_at desc,i.installation_id limit 1) v on true
    order by v.last_seen_at desc nulls last,u.id;
end;
$$;

-- Returns how many of the chosen people have a phone that can receive it.
create function public.send_admin_message(
  p_user uuid,p_request_id uuid,p_people uuid[],p_kind text,p_title text,p_body text
) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_admin(p_user);
  content jsonb := jsonb_build_object('people',to_jsonb(p_people),'kind',p_kind,'title',p_title,'body',p_body);
  earlier split_private.admin_actions;
  people_reached integer;
begin
  if p_request_id is null or coalesce(cardinality(p_people),0)=0
    or p_kind is null or p_kind not in ('version','news','maintenance')
    or p_title is null or p_title<>btrim(p_title) or char_length(p_title) not between 1 and 60
    or p_body is null or p_body<>btrim(p_body) or char_length(p_body) not between 1 and 240 then
    raise invalid_parameter_value;
  end if;

  select count(distinct user_id) into people_reached
    from public.push_devices where user_id=any(p_people);
  insert into split_private.admin_actions(id,admin_id,action,details,reached)
    values(p_request_id,actor,'message_sent',content,people_reached)
    on conflict (id) do nothing;
  if not found then
    select * into earlier from split_private.admin_actions where id=p_request_id;
    if earlier.admin_id is distinct from actor or earlier.details<>content then
      raise sqlstate 'PT409';
    end if;
    return earlier.reached;
  end if;

  -- Without a channel Expo uses its default one. Older apps drop a message for a channel they don't have.
  insert into split_private.push_checks(request_id,token)
    select net.http_post(
        url := 'https://exp.host/--/api/v2/push/send',
        body := jsonb_build_object(
          'to',d.token,
          'title',p_title,
          'body',p_body,
          'priority','high',
          'data',jsonb_build_object('announcement',p_kind)),
        timeout_milliseconds := 10000),
      d.token
    from public.push_devices d where d.user_id=any(p_people);
  return people_reached;
end;
$$;

revoke all on function split_private.check_admin(uuid),public.is_admin(),public.read_admin_people(uuid),
  public.send_admin_message(uuid,uuid,uuid[],text,text,text) from public,anon,authenticated;
grant execute on function public.is_admin(),public.read_admin_people(uuid),
  public.send_admin_message(uuid,uuid,uuid[],text,text,text) to authenticated;
