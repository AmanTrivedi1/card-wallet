-- Releases are now read from GitHub Releases. Apply this only after every
-- installed app has the update that stopped reading this table.
-- This cannot be undone. Preview first: select * from public.app_releases;
drop table public.app_releases;
