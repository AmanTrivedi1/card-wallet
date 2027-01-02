-- Admins can see whether the server is healthy. It only reads.

-- Stops before changing anything if this project doesn't allow it.
do $$
begin
  if not (has_table_privilege('cron.job','select') and has_table_privilege('cron.job_run_details','select')
    and has_table_privilege('net._http_response','select')) then
    raise exception 'This role can’t read the scheduled jobs. Nothing was changed.';
  end if;
end;
$$;

create function public.read_admin_health(p_user uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform split_private.check_admin(p_user);
  return jsonb_build_object(
    'spaceUsed',pg_catalog.pg_database_size(pg_catalog.current_database()),
    -- The job that waited longest. Nothing when one of them never worked.
    'jobsRanAt',(select case when bool_and(last_success is not null) then min(last_success) end
      from (select (select max(d.start_time) from cron.job_run_details d
          where d.jobid=j.jobid and d.status='succeeded') as last_success
        from cron.job j where j.active) jobs),
    -- pg_net keeps an answer for 6 hours.
    'notificationsFailed',(select count(*) from net._http_response
      where status_code is distinct from 200),
    'people',(select count(*) from split_private.admin_people),
    'oldVersions',(select count(*) from split_private.admin_people where is_old_version));
end;
$$;

revoke all on function public.read_admin_health(uuid) from public,anon,authenticated;
grant execute on function public.read_admin_health(uuid) to authenticated;
