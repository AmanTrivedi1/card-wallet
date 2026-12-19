-- Android preview releases. Only trusted database administrators publish APK links.
create table public.app_releases (
  version text primary key check (version ~ '^(0|[1-9][0-9]{0,8})([.](0|[1-9][0-9]{0,8})){2}$'),
  build_number integer not null check (build_number > 0),
  download_url text not null check (download_url like 'https://%' and length(download_url) <= 2048),
  release_notes text not null default '' check (length(release_notes) <= 4000),
  released_at timestamptz not null default now()
);

alter table public.app_releases enable row level security;
revoke all on public.app_releases from public, anon, authenticated;
grant select on public.app_releases to authenticated;

create policy "Signed-in users can read published releases"
  on public.app_releases for select to authenticated
  using (released_at <= now());

-- These self-reported values are informational only. Never use them for authorization.
create table public.user_app_versions (
  user_id uuid not null references auth.users (id) on delete cascade,
  installation_id uuid not null,
  app_version text not null check (length(app_version) between 1 and 40),
  build_number text check (length(build_number) between 1 and 20),
  ota_update_id uuid,
  last_seen_at timestamptz not null default now(),
  primary key (user_id, installation_id)
);

alter table public.user_app_versions enable row level security;
revoke all on public.user_app_versions from public, anon, authenticated;
grant select, insert, update on public.user_app_versions to authenticated;

create policy "Users can read their own installations"
  on public.user_app_versions for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can register their own installations"
  on public.user_app_versions for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can refresh their own installations"
  on public.user_app_versions for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create function public.set_installation_last_seen()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.last_seen_at := now();
  return new;
end;
$$;

create trigger user_app_versions_last_seen
  before insert or update on public.user_app_versions
  for each row execute function public.set_installation_last_seen();
