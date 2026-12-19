-- Analytics Phase 6: categories the user chose to remember per merchant.
-- One row per user; the merchant-to-category map is encrypted on the device
-- with the vault key, so merchant names never appear here in plain text.

create table public.merchant_preferences (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,

  -- Encrypted { merchants: { [merchant]: category } } (base64 AES-256-GCM).
  encrypted_payload text not null,
  payload_nonce text not null,
  key_version integer not null default 1,
  schema_version integer not null default 1,
  -- Increases on every change so a stale edit cannot overwrite a newer one.
  revision integer not null default 1 check (revision >= 1),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.merchant_preferences is 'Remembered merchant categories. End-to-end encrypted in encrypted_payload.';

alter table public.merchant_preferences enable row level security;

create policy "Users can view their own merchant preferences"
  on public.merchant_preferences for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can add their own merchant preferences"
  on public.merchant_preferences for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own merchant preferences"
  on public.merchant_preferences for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own merchant preferences"
  on public.merchant_preferences for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create trigger merchant_preferences_set_updated_at
  before update on public.merchant_preferences
  for each row execute function public.set_updated_at();
