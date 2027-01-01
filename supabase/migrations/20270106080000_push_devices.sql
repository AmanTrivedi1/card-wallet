-- The phones that can receive push notifications, one row for each phone.
-- Ending a login session removes its phone, so a signed-out phone gets nothing.
create table public.push_devices (
  token text primary key check (token ~ '^Expo(nent)?PushToken\[[^][[:space:]]{1,200}\]$'),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid not null references auth.sessions(id) on delete cascade
);
create index push_devices_user on public.push_devices(user_id);
create index push_devices_session on public.push_devices(session_id);
alter table public.push_devices enable row level security;
-- No policies or grants. Only the function below writes phones.
revoke all on public.push_devices from public,anon,authenticated;

-- A phone belongs to whoever signed in on it last.
create function public.register_push_device(p_user uuid,p_token text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := split_private.check_actor(p_user);
begin
  insert into public.push_devices(token,user_id,session_id)
    values(p_token,actor,(auth.jwt()->>'session_id')::uuid)
    on conflict (token) do update
      set user_id=excluded.user_id,session_id=excluded.session_id;
end;
$$;

revoke all on function public.register_push_device(uuid,text) from public,anon,authenticated;
grant execute on function public.register_push_device(uuid,text) to authenticated;
