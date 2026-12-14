-- Stage 3: the user's saved cards. Card number, CVV, expiry and name on card
-- are encrypted on the device and stored only in encrypted_payload.
-- See docs/architecture/architecture.md §7.1 and §7.2.

create table public.payment_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,

  -- Readable metadata: what the list, bills and reminders need without unlocking.
  card_type text not null check (card_type in ('credit', 'debit')),
  issuer_name text not null check (char_length(issuer_name) between 1 and 60),
  card_name text check (card_name is null or char_length(card_name) <= 60),
  network text not null check (
    network in ('visa', 'mastercard', 'rupay', 'amex', 'diners', 'discover', 'jcb', 'maestro', 'unionpay', 'other')
  ),
  last_four text not null check (last_four ~ '^[0-9]{4}$'),
  color text not null default 'graphite' check (color in ('graphite', 'gold', 'jade')),
  due_day smallint check (due_day between 1 and 31),
  reminder_enabled boolean not null default false,
  reminder_days_before smallint not null default 2 check (reminder_days_before between 0 and 30),

  -- Encrypted secrets (base64 AES-256-GCM with the user's vault key).
  encrypted_payload text not null,
  payload_nonce text not null,
  key_version integer not null default 1,
  schema_version integer not null default 1,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Debit cards have no bill, so no due day.
  constraint payment_cards_debit_has_no_due_day check (card_type = 'credit' or due_day is null)
);

comment on table public.payment_cards is 'Saved payment cards. Secrets are end-to-end encrypted in encrypted_payload.';

create index payment_cards_user_id_idx on public.payment_cards (user_id);

-- Row Level Security: users can only see and change their own cards.
alter table public.payment_cards enable row level security;

create policy "Users can view their own cards"
  on public.payment_cards for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can add their own cards"
  on public.payment_cards for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own cards"
  on public.payment_cards for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own cards"
  on public.payment_cards for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create trigger payment_cards_set_updated_at
  before update on public.payment_cards
  for each row execute function public.set_updated_at();
