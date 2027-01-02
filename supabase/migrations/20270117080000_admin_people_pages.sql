-- The admin area with many users: people come in pages with a search, the server counts, and a message goes to an
-- audience instead of a list of people.
drop function public.read_admin_people(uuid);
drop function public.send_admin_message(uuid,uuid,uuid[],text,text,text);

-- "1.2.0" and build "9" become {1,2,0,9}, which compares in the right order.
create function split_private.version_key(p_version text,p_build text) returns integer[]
language sql immutable set search_path = '' as $$
  select case when p_version ~ '^\d{1,9}(\.\d{1,9}){2}$'
    then string_to_array(p_version,'.')::integer[] || coalesce(substring(p_build from '^\d{1,9}$')::integer,0) end;
$$;

create index profiles_newest on public.profiles(created_at desc,id desc);

create view split_private.admin_people as
  select p.id,p.full_name,u.email::text as email,p.created_at as joined_at,
    v.app_version,v.last_seen_at,
    coalesce(split_private.version_key(v.app_version,v.build_number)<newest.version,false) as is_old_version,
    exists (select 1 from public.push_devices d where d.user_id=p.id) as has_notifications
  from public.profiles p
    join auth.users u on u.id=p.id
    left join lateral (select i.app_version,i.build_number,i.last_seen_at
      from public.user_app_versions i where i.user_id=p.id
      order by i.last_seen_at desc,i.installation_id limit 1) v on true
    cross join (select max(split_private.version_key(app_version,build_number)) as version
      from public.user_app_versions) newest;

create function public.read_admin_summary(p_user uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform split_private.check_admin(p_user);
  return (select jsonb_build_object(
      'people',count(*),
      'openedThisWeek',count(*) filter (where last_seen_at>now()-interval '7 days'),
      'onNewest',count(*) filter (where app_version is not null and not is_old_version),
      'notificationsOn',count(*) filter (where has_notifications),
      'oldVersions',count(*) filter (where is_old_version),
      'oldVersionsReached',count(*) filter (where is_old_version and has_notifications))
    from split_private.admin_people);
end;
$$;

-- Newest people first. The last person of a page is the cursor for the next one.
create function public.read_admin_people(
  p_user uuid,p_search text,p_filter text,p_joined_before timestamptz,p_id_before uuid,p_limit integer
) returns setof split_private.admin_people
language plpgsql stable security definer set search_path = '' as $$
begin
  perform split_private.check_admin(p_user);
  if p_search is null or p_filter is null or p_filter not in ('all','oldVersions','notificationsOff')
    or p_limit is null or p_limit not between 1 and 100 then
    raise invalid_parameter_value;
  end if;
  return query
    select * from split_private.admin_people a
      where (p_joined_before is null or (a.joined_at,a.id)<(p_joined_before,p_id_before))
        and (p_search='' or strpos(lower(a.email),lower(p_search))>0
          or strpos(lower(a.full_name),lower(p_search))>0)
        and (p_filter<>'oldVersions' or a.is_old_version)
        and (p_filter<>'notificationsOff' or not a.has_notifications)
      order by a.joined_at desc,a.id desc
      limit p_limit;
end;
$$;

create function public.read_admin_person(p_user uuid,p_person uuid) returns setof split_private.admin_people
language plpgsql stable security definer set search_path = '' as $$
begin
  perform split_private.check_admin(p_user);
  return query select * from split_private.admin_people where id=p_person;
end;
$$;

-- Returns how many people have a phone that can receive it. p_person is set only for one person.
create function public.send_admin_message(
  p_user uuid,p_request_id uuid,p_audience text,p_person uuid,p_title text,p_body text
) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_admin(p_user);
  content jsonb := jsonb_build_object('audience',p_audience,'person',p_person,'title',p_title,'body',p_body);
  earlier split_private.admin_actions;
  chosen uuid[];
begin
  if p_request_id is null
    or p_audience is null or p_audience not in ('everyone','oldVersions','onePerson')
    or (p_audience='onePerson') <> (p_person is not null)
    or p_title is null or p_title<>btrim(p_title) or char_length(p_title) not between 1 and 60
    or p_body is null or p_body<>btrim(p_body) or char_length(p_body) not between 1 and 240 then
    raise invalid_parameter_value;
  end if;

  select coalesce(array_agg(id),'{}') into chosen from split_private.admin_people
    where has_notifications
      and (p_audience<>'oldVersions' or is_old_version)
      and (p_audience<>'onePerson' or id=p_person);
  insert into split_private.admin_actions(id,admin_id,action,details,reached)
    values(p_request_id,actor,'message_sent',content,cardinality(chosen))
    on conflict (id) do nothing;
  if not found then
    select * into earlier from split_private.admin_actions where id=p_request_id;
    if earlier.admin_id is distinct from actor or earlier.details<>content then
      raise sqlstate 'PT409';
    end if;
    return earlier.reached;
  end if;

  -- Expo takes 100 phones in one request. Without a channel it uses the default one: an older app drops a message
  -- for a channel it doesn't have.
  perform net.http_post(
      url := 'https://exp.host/--/api/v2/push/send',
      body := jsonb_build_object(
        'to',jsonb_agg(token),
        'title',p_title,
        'body',p_body,
        'priority','high',
        'data',case when p_audience='oldVersions' then '{"announcement":"version"}' else '{}' end::jsonb),
      timeout_milliseconds := 10000)
    from (select token,(row_number() over (order by token)-1)/100 as batch
      from public.push_devices where user_id=any(chosen)) phones
    group by batch;
  return cardinality(chosen);
end;
$$;

revoke all on split_private.admin_people from public,anon,authenticated;
revoke all on function split_private.version_key(text,text),public.read_admin_summary(uuid),
  public.read_admin_people(uuid,text,text,timestamptz,uuid,integer),public.read_admin_person(uuid,uuid),
  public.send_admin_message(uuid,uuid,text,uuid,text,text) from public,anon,authenticated;
grant execute on function public.read_admin_summary(uuid),
  public.read_admin_people(uuid,text,text,timestamptz,uuid,integer),public.read_admin_person(uuid,uuid),
  public.send_admin_message(uuid,uuid,text,uuid,text,text) to authenticated;
