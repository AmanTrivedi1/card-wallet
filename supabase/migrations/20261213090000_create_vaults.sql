-- Stage 1/2: one vault per user. Holds only encrypted (wrapped) key material.
-- The passphrase, recovery key and plaintext vault key never reach the database.
-- See docs/architecture/architecture.md §7.1 and §8.1.

create table public.vaults (
  user_id uuid primary key references auth.users (id) on delete cascade,
  -- Key-derivation algorithm and version, e.g. 'argon2id-v1'.
  kdf text not null,
  -- Salt (base64) and cost parameters for the KDF.
  kdf_params jsonb not null,
  -- Vault key encrypted with the passphrase-derived key (base64 AES-256-GCM).
  wrapped_vault_key text not null,
  wrapped_vault_key_nonce text not null,
  -- Vault key encrypted with the recovery key (base64 AES-256-GCM).
  recovery_wrapped_vault_key text not null,
  recovery_wrapped_vault_key_nonce text not null,
  key_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.vaults is 'Per-user vault key, wrapped by the passphrase and by the recovery key.';

alter table public.vaults enable row level security;

create policy "Users can view their own vault"
  on public.vaults for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own vault"
  on public.vaults for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own vault"
  on public.vaults for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- No delete policy: the vault is removed with the user (on delete cascade).

create trigger vaults_set_updated_at
  before update on public.vaults
  for each row execute function public.set_updated_at();
