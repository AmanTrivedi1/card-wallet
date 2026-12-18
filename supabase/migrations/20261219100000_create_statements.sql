-- Analytics Phase 4: imported card statements and per-card statement settings.
-- Amounts, transactions and saved PDF passwords are encrypted on the device
-- with the user's vault key; only dates and identifiers are readable here.
-- See docs/architecture/architecture.md §7.1 and docs/features/analytics-plan.md.

-- Child tables reference (user_id, id) so a row can only point at its owner's card.
alter table public.payment_cards
  add constraint payment_cards_user_id_id_key unique (user_id, id);

-- ─── statements ──────────────────────────────────────────────────────────────

create table public.statements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  card_id uuid not null,

  -- Readable metadata: what history lists and duplicate checks need without unlocking.
  period_start date,
  period_end date not null,
  statement_date date not null,
  due_date date not null,
  -- Keyed hash of the original PDF; the key is derived from the vault key.
  fingerprint text not null check (char_length(fingerprint) between 32 and 128),

  -- Encrypted totals and transactions (base64 AES-256-GCM with the vault key).
  encrypted_payload text not null,
  payload_nonce text not null,
  key_version integer not null default 1,
  schema_version integer not null default 1,
  -- Increases on every replacement so a stale edit cannot overwrite a newer one.
  revision integer not null default 1 check (revision >= 1),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint statements_card_fkey foreign key (user_id, card_id)
    references public.payment_cards (user_id, id) on delete cascade,
  constraint statements_period_order check (period_start is null or period_start <= period_end),
  constraint statements_due_after_period check (due_date >= period_end),
  constraint statements_user_fingerprint_key unique (user_id, fingerprint),
  constraint statements_card_period_key unique (card_id, period_end)
);

comment on table public.statements is 'Imported card statements. Amounts and transactions are end-to-end encrypted in encrypted_payload.';

create index statements_user_card_idx on public.statements (user_id, card_id, period_end desc);

alter table public.statements enable row level security;

create policy "Users can view their own statements"
  on public.statements for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can add their own statements"
  on public.statements for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own statements"
  on public.statements for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own statements"
  on public.statements for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create trigger statements_set_updated_at
  before update on public.statements
  for each row execute function public.set_updated_at();

-- ─── card_statement_settings ─────────────────────────────────────────────────

create table public.card_statement_settings (
  card_id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,

  -- Encrypted { password } the user chose to remember for this card's statements.
  encrypted_payload text not null,
  payload_nonce text not null,
  key_version integer not null default 1,
  schema_version integer not null default 1,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint card_statement_settings_card_fkey foreign key (user_id, card_id)
    references public.payment_cards (user_id, id) on delete cascade
);

comment on table public.card_statement_settings is 'Per-card statement settings. Saved PDF passwords are end-to-end encrypted.';

create index card_statement_settings_user_id_idx on public.card_statement_settings (user_id);

alter table public.card_statement_settings enable row level security;

create policy "Users can view their own statement settings"
  on public.card_statement_settings for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can add their own statement settings"
  on public.card_statement_settings for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own statement settings"
  on public.card_statement_settings for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own statement settings"
  on public.card_statement_settings for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create trigger card_statement_settings_set_updated_at
  before update on public.card_statement_settings
  for each row execute function public.set_updated_at();
