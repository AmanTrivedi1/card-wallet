-- Stage 4: cache issuer metadata by BIN. A BIN identifies a bank, not a person
-- or card. See docs/architecture/architecture.md §7.1.

create table public.bin_cache (
  bin text primary key check (bin ~ '^[0-9]{6,8}$'),
  issuer_name text,
  card_type text check (card_type is null or card_type in ('credit', 'debit')),
  card_level text,
  network text,
  country text,
  fetched_at timestamptz not null default now()
);

comment on table public.bin_cache is
  'Caches bank metadata per BIN. A BIN identifies a bank, not a person or card.';

alter table public.bin_cache enable row level security;

create policy "Signed-in users can read BIN cache"
  on public.bin_cache for select
  to authenticated
  using (true);

-- Only the bin-lookup Edge Function writes, using the service role.
