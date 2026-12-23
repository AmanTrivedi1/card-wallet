-- New Supabase projects no longer expose tables by default, so state the access these need.
revoke all on public.profiles, public.vaults, public.payment_cards, public.bin_cache,
  public.statements, public.card_statement_settings, public.merchant_preferences from anon;

grant select on public.profiles, public.bin_cache to authenticated;
grant update (full_name, reminder_days_before) on public.profiles to authenticated;
grant select, insert, update on public.vaults to authenticated;
grant select, insert, update, delete on public.payment_cards, public.statements,
  public.card_statement_settings, public.merchant_preferences to authenticated;

-- The bin-lookup function reads and fills the cache.
grant select, insert, update on public.bin_cache to service_role;
