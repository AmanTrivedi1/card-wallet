---
name: supabase-backend
description: Card Wallet rules for Supabase and PostgreSQL. Use when writing or reviewing migrations, tables, RLS policies, grants, database functions, triggers, scheduled jobs, Realtime, Edge Functions, or app services that query Supabase, and when preparing SQL for the user to run.
---

# Supabase backend

**Covers:** schema, access, database functions, queries, Edge Functions.
**Elsewhere:** client caching and retries in [react-native-development](../react-native-development/SKILL.md). Encryption in [security-privacy](../security-privacy/SKILL.md). Tables in the [architecture guide](../../../docs/architecture/architecture.md#7-data-model). Setup in [auth-setup.md](../../../docs/auth-setup.md).

## Must

### Changes to the live database

- The user applies migrations and deploys functions. Prepare them, say when a migration is final and whether the app works without it, then wait.
- Keep live changes separate from local edits. Never edit a migration that may have been applied. Add a new one.
- Name a migration after the newest file so it sorts last. Existing names run ahead of today's date.
- Plan compatibility with installed app versions and a recovery path for risky data changes. Drop a column only after no supported version reads it.
- Add a table or column only when existing ones cannot hold the data.
- For SQL that deletes data, start with a read-only preview, stop when the expected account is missing, and say it cannot be undone.

### Access

- Enforce authorization on the server. Derive identity from the authenticated request.
- Enable RLS on every table. State grants explicitly, because new Supabase projects expose nothing by default: `revoke all … from anon`, then grant only the operations used.
- Write ownership as `(select auth.uid()) = user_id`, with `with check` on inserts and updates.
- Keep internal helpers in `split_private`, revoked from every client role.
- Keep privileged credentials out of clients.
- `public.check_request` runs before every API request and uses `PT401`, `PT418` and `PT451`. No other function may raise them. A table that belongs to a person references `auth.users` with `on delete cascade`, so `erase_person` empties it too. A new copy of a person's name is added to `rename_person`.

### Functions that write shared data

Do these in order, in one transaction:

1. Check the actor and membership.
2. Lock the affected rows in a consistent order.
3. Return the earlier result for a repeated request ID, and refuse the same ID with a different payload.
4. Check the expected revision.
5. Validate the values.
6. Write the rows and one activity event together.

Set `search_path = ''`, qualify every name, revoke default access and grant only the needed roles. Raise a known error code and map it in the feature's rejection helper.

### Queries from the app

- Use the single client in `lib/supabase.ts`. It limits every database request to 30 seconds.
- Select named columns, never `*`, in reads. Order lists with a unique tie-breaker and page them with a cursor. The API returns at most 1,000 rows.
- Parse responses with Zod. Generated database types do not replace this.
- Use parameterized filters. Put only validated values into `.or()` strings.
- Avoid one query per row. Join, or write one function.
- Index the columns used for ownership, filters, ordering and foreign keys that are looked up or cascade.
- Protect a direct insert from duplicates with a client-generated ID and `upsert`, or a unique key.

### Edge Functions

- Authenticate the caller, validate the method and body, bound external requests with a timeout, limit repeated calls and validate the provider's response.
- Return safe errors and log only codes.

### Realtime

- Send content-free change signals on private channels and let the app refetch. Catch up after joining and reconnecting.

## Prefer

- Database constraints for rules that must always hold, with friendly checks in the app.
- `security invoker` unless the function must bypass RLS.

## Avoid

- Trusting a user ID sent by the app without comparing it with `auth.uid()`.
- Several client writes for one action. Use one function.
- `security definer` without `search_path = ''` and revoked defaults.
- Changing the database only in the dashboard.

```sql
create policy "Users can view their own cards" on public.payment_cards
  for select to authenticated using ((select auth.uid()) = user_id);

revoke all on function public.save_split_group(uuid, uuid, uuid, integer, text, text, date, date)
  from public, anon, authenticated;
```

**Examples to follow:** `20261230080000_split_group_lifecycle.sql`, `20270105080000_explicit_table_grants.sql`, `split/shared/request.ts`, `supabase/functions/bin-lookup/index.ts`.

## Verify

- [ ] All migrations run in order on a throwaway database outside the repository, such as in-memory PostgreSQL. SQL tests are not kept in the repository.
- [ ] Checked the owner, another account, someone who left, and no login, for each allowed operation.
- [ ] Checked a repeated request, a stale revision and simultaneous writes.
- [ ] Edge Functions were checked with their own tooling. The app typecheck excludes them.
- [ ] Told the user exactly which file to run or deploy, and what was not tested live.
