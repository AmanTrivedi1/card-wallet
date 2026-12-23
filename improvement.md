# Card Wallet improvement backlog

Review baseline `main` · `9c38d7d` · clean working tree before this document. This is a review and a plan. No fixes have shipped from this list.

## How to use this review

Start with **01–06**. They affect what users are told about debts, what happens after a write and which private data remains visible. Work on one observable behavior per change. The later sections cover ownership, consistency and lower-risk cleanup. Check a box only after recording the change, tests and any outstanding device or database verification. If an investigation disproves a risk, record the evidence and close it without a rewrite.

- **Observed** means the code path exists in this revision. **Risk** means the consequence depends on timing, server state, data volume or product intent. **Check** means verify before deciding whether to change anything.
- Paths under a feature start at `src/features/`. Within Split, paths start at `src/features/split/`. Line numbers refer to the baseline. Search by symbol after edits.
- Scope covered tracked application code, routes, UI, hooks, providers, services, utilities, tests, configuration, native modules, build scripts, migrations and the Edge Function. The file index below records the static pass. Import and syntax checks were combined with targeted reading of implementations, callers and contracts. Generated PDF.js content, dependencies, binaries, design images and generated native output are outside the handwritten logic review. A static scan cannot establish every runtime behavior or certify every line.
- TypeScript, ESLint with zero warnings and formatting passed on the baseline. No Jest, emulator, physical device, remote database or deployment was run for this review. Passing lint does not establish correct workflow ownership.

### Rules for every future fix

1. Read [AGENTS.md](AGENTS.md), [coding practices](.agents/skills/card-wallet-coding/best-practices.md), [architecture §§5.1–5.4](docs/architecture/architecture.md), the current diff, callers, nearest maintained example and tests. For Split, read the [plan](docs/features/split-impleentation.md) and [tracker](docs/features/split-tracker.md). Confirm the latest effective SQL definition before relying on a migration.
2. Write down the intended outcome, failure case, current reproduction and verification first. When unclear, **stop and look it up in the browser before implementing**. Prefer official documentation for the installed version. Record the link, applicable rule and decision in the change description. Check [Expo’s documentation index](https://docs.expo.dev/llms.txt) and matching [SDK documentation](https://docs.expo.dev/versions/v58.0.0/) against package.json. Check Splitwise’s official help for unclear parity decisions and get approval for deviations. Do not infer rules from one screenshot.
3. Keep code simple and traceable. No magic numbers, hidden writes, clever chains, unexplained casts, speculative abstractions or wrapper per tap. Name thresholds with units and explain the reason. Prefer a small typed function with explicit inputs, early returns and one obvious outcome. Another developer should be able to follow success, refusal, cancellation and unknown outcome without jumping through unrelated files.
4. **Route** composes the screen. **Component** renders values, accessibility, navigation, ordinary taps and temporary visual state. **Feature hook** owns async work, form state, retries, query selection and cancellation. **Pure feature helper** owns eligibility, exact calculations and transformations. **Service** validates external data, performs I/O and returns a typed result. **Database** enforces identities, permissions, invariants and atomic writes. Keep platform adapters in lib. See [React’s guidance on custom hooks](https://react.dev/learn/reusing-logic-with-custom-hooks).
5. Keep existing Context, TanStack Query and React Hook Form with Zod. Keep deterministic rules testable without React. Reuse current files where sensible. Preserve navigation, appearance, contracts, stored formats, account boundaries, masking and approved behavior. Separate behavior changes from mechanical moves. No blanket Redux migration, memoization, new framework or repository-wide rename.
6. For each fix, add the smallest meaningful regression test. Run `npm run check` and `git diff --check`. Validate SQL, native code and Edge Functions separately when touched. Record any skipped check. Review the final diff, update affected architecture diagrams and tracker entries, and leave commits, live migrations, builds and OTA publication to explicit approval.

### Rechecked after the cleanup

The earlier count of 17 direct Split service imports in UI is obsolete. The current pass found **zero runtime service imports in Split TSX**. PaymentEditor imports a type at line 18. AuthProvider and VaultProvider are the two TSX runtime service import sites detected across the app. Provider composition warrants a different review from ordinary screen rendering.

Keep the invitation review action in `invitations/hooks/use-invitations.ts` around line 69, `useSimplifyDebts`, and the existing leave, remove, delete, comment, payment and refund hooks. Remaining work concerns decisions and payloads around them. No static local runtime import cycle or feature import in shared UI/utilities surfaced in the checked graph. Continue enforcing the boundary.

## First fixes

### 01 · Group actions can treat unknown balances as settled

- [ ] **Observed** `groups/components/leave-group.tsx:18–38` accepts missing rows or identity as settled. `member-details.tsx:37–48` accepts missing group rows. `group-delete.tsx:16–21,31–46` falls back to an empty list and checks members against rows. This can hide a warning while loading or after failure.
- [ ] **Observed** `balances/utils/balances.ts:32–39` uses every on a possibly empty list, defaults missing member net to zero and accepts an unavailable ledger after the net check. Verify which omissions mean genuinely no expenses. Distinguish a successful empty result from missing or incomplete evidence.
- [ ] Return a typed decision for pending, unavailable, settled or open. Cover every currency. With simplification on, check net. With it off, check individual outstanding pairs even when net is zero. Derive this once for the current group. Avoid a nested rescan per member if the same pass can produce all results.
- [ ] Keep sensitive actions pending until known, offer retry and recheck on change. Leave and removal require settlement. Preserve the owner’s ability to delete after the appropriate warning. Do not silently impose a new prohibition. Keep server checks in `supabase/migrations/20261230080000_split_group_lifecycle.sql:673–728` and verify the latest replacements.
- **Verify** offline, initial load, failed refresh, zero expenses, missing member, offsetting debts, two currencies, changed membership and an expense added while confirmation is open. No false “settled” or missing warning.

### 02 · Card deletion can leave dependent caches stale

- [ ] **Observed** `cards/hooks/use-card-mutations.ts:19–24,42–51` invalidates cards. `supabase/migrations/20261219100000_create_statements.sql:36–37,90–91` also cascades dependent data. `statements/hooks/statement-query-keys.ts:1–11` owns separate statements and per-card settings keys. Check the dismissal path in `cards/hooks/use-card-details.ts:61–70`.
- [ ] At the existing integration boundary, clear the deleted card’s settings and refresh affected account statements after confirmed deletion. Check consumers in analytics and Split purchase selection. Respect the cards-to-statements dependency direction in §5.4. Avoid importing statements into cards or clearing every account’s cache.
- **Verify** prime all views, delete, navigate back immediately and after reconnect. Deleted items disappear, unrelated cards and accounts remain intact, and failed deletion preserves data.

### 03 · Separate a saved write from refreshing its screen

- [ ] **Observed** `shared/use-split-action.ts:12–31` awaits refresh before the abort check and broadly invalidates the user prefix even for returned refusals. Busy cleanup is conditional on abort state. **Risk** a throwing refresh can obscure a completed write. Normal query refresh may instead resolve with an error result. Inspect both paths.
- [ ] Commit the typed mutation result first. Handle stale reads independently. Check active identity before callbacks. Release the correct operation’s lock on all exits, including account change, without clearing a newer request. Refresh specific affected keys once. Preserve a targeted reload for genuine revision conflicts.
- [ ] `shared/use-split-realtime.ts:18–26` waits for all Split fetches to become idle. Measure duplicate reads and possible starvation during continuous fetching. Coalesce bursts without dropping the last event. Check reconnect, unmount and account switch. Follow [TanStack invalidation semantics](https://tanstack.com/query/latest/docs/framework/react/guides/query-invalidation).
- **Verify** double tap, refusal, success then failed refresh, two devices editing, repeated events, slow unrelated query, logout mid-write. One logical write and one activity entry. A stale view can retry the read independently.

### 04 · Preserve the same operation after a lost answer

- [ ] `groups/hooks/use-group-form.ts:28–62` changes the request ID when serialized values change. `groups/components/group-form.tsx:24–46` lacks a pending-outcome Back guard. **Risk** a committed create with a lost response followed by an edit and resubmit can become a second group. Keep an immutable submitted snapshot and ID until a definite answer. Disable conflicting edits, guard dismissal and provide explicit recovery.
- [ ] `invitations/hooks/use-issue-invite.ts:40–57` ties token reuse to email and name. Distinguish issuance failure from a cancelled or failed share after issuance. Reopen sharing for the same valid invite. Never log or persist raw invitation secrets for diagnostics.
- [ ] `expenses/components/default-split.tsx:14–49` prepares the revision and payload and decides stale/saving behavior. Move to the owning hook. Verify the purpose of the INR example total 200000 in minor units before changing the existing EXAMPLE_TOTAL constant. Check how the default write uses sample amounts before changing its contract. Check unknown outcome, member changes and stale revision.
- **Verify** simulate commit followed by timeout, Back, edit, retry and share cancellation. Identical retry returns the same result. A definitive refusal permits correction. No duplicate group, invite, default or event.

### 05 · Reminder permission and logout cleanup

- [ ] `bills/hooks/use-reminder-sync.ts:19–53` can reach `src/lib/notifications.ts:71–88` from an effect when data appears. Separate silent permission checks from the user-triggered permission prompt. Cover shared reminders and changes of day. Give a clear denied path.
- [ ] `auth/providers/auth-provider.tsx:21–60` combines auth events with cleanup and silently catches cancellation failure. Keep session ownership here. Isolate cleanup ordering, handle failure safely and ensure a late scheduling operation cannot repopulate another account’s reminders.
- **Verify** first install, permission denied or revoked, background resume, midnight, sign-out while scheduling and immediate account switch. No unexpected prompt or previous account reminders.

### 06 · Statement review cancellation and conflict recovery

- [ ] `statements/hooks/use-statement-review.ts:73–105` clears pending timers during cleanup. A wait promise can remain unresolved. Make cancellation complete the wait and check the active operation before processing more items or updating state.
- [ ] Separate conflict writes at 114–151 from password remembering and retry at 158–202. A failure to remember a password must not cause an already saved statement to be imported again. Keep decrypted content transient.
- **Verify** cancel mid-delay, lock, unmount, duplicate import, replace conflict, partial success and optional password-save failure. A subsequent import starts cleanly.

## Component and route ownership

Use the following as independent review tasks. A conditional that displays a loading spinner is presentation. A conditional deciding who may change an expense, which currency to save or which requests to retry belongs with the feature logic.

### 07 · Loading and selecting a ledger

- [ ] `expenses/components/expense-loader.tsx:29–83` coordinates settings and membership retries, interprets direct-ledger membership, chooses defaults and currency and supplies a member refresh to the draft. Have the feature hook return a ready draft context or a specific unavailable state and one retry action. Test one failed source, stale settings, departed member and a two-person direct ledger.
- [ ] `expenses/components/saved-expense.tsx:28–63` combines member and entry queries, refreshes both and derives departure status. Distinguish known departure from incomplete membership. Share the same rule with details and editing. Verify a late response cannot enable a forbidden action.
- [ ] `expenses/components/ledger-picker.tsx:27–35,65–67,92–97` filters loaded pages. A search can appear empty while more pages exist. Distinguish no matches in loaded results from an exhausted search. Prefer existing server search or an explicit load-more path. Verify a match on page two and a page-two failure.
- [ ] Compare blocked-friend filtering there with `friends/components/friends-list.tsx:17–23` and `friend-loader.tsx:34`. Define separate policies for inviting, accessing history and adding an expense. Preserve legitimate history after blocking. Verify both sides of a block and unblock.
- [ ] `invitations/components/invitation-list.tsx:21–22` uses the presence of group_name to classify invitations. Prefer a typed kind or group identifier if the contract supplies it. Verify missing labels, renamed groups, direct and group invitations to the same person.

### 08 · Expense permissions and history

- [ ] `expenses/components/expense-details.tsx:37–53,76,151` derives ledger openness from archival state, kind and member count, combines it with departure status and computes refundable shares. Return named capabilities and the refundable result from one tested feature decision. Keep the existing calculation utility.
- [ ] Compare `expense-refund.tsx:22–31` and its empty fallback, `expense-removed.tsx:24` for restore and `expense-comments.tsx:43,97,121` for posting. A failed refund lookup must not imply there were no previous refunds. Ensure deleted, archived, stale, missing and departed states behave consistently with the server. Exercise direct links as well as visible buttons.
- [ ] `comment-row.tsx:16–20` receives refresh plumbing. Keep row-local menu state in the row and let the comments hook own the refresh after changes. Test adding or removing a comment while another device updates the thread.
- [ ] `expenses/components/expense-history.tsx:60`, `groups/components/group-list.tsx:35` and `shared/history-list.tsx:88` select next-page versus initial retry in UI. Expose the correct action from each query owner. Preserve prior rows and scroll position. Verify first load, later page, reconnect and duplicate taps.
- [ ] See the retry index below for remaining calls. A single already chosen retry callback wired to a button needs no extra wrapper. Prioritize components choosing data sources or refresh order.

### 09 · Refunds, payments and balances

- [ ] `expenses/components/refund-form.tsx:29–40,57–74` totals remaining amounts, chooses an initial payer, parses and allocates amounts and builds the dated submission. Derive one reviewed allocation and reuse it until confirmed or explicitly edited. Test previous partial refunds, uneven rounding, exact remaining amount, one minor unit over, multiple payers and a simultaneous refund.
- [ ] `settlements/components/record-payment.tsx:30` and `payment-editor.tsx:34–53,91–100` select the outstanding balance, direction, maximum, fallback INR, revision drift and preview request ID. Move preparation into the existing payment workflow. Keep the frozen reviewed balance, prevent fallback currency from reaching a real submission and preserve the ID through uncertain retries. Use the typed payment service. Test reversed direction, zero, partial, changed revision, currency mismatch and timeout.
- [ ] `settlements/components/payment-details.tsx:38–47` derives reversal eligibility from sender and recipient. Check current membership, existing reversal and archived state against SQL. Test both parties, a third member and repeat reversal.
- [ ] `balances/components/group-balances.tsx`, `simplify-debts.tsx:29`, `balance-summary.tsx:20` and `settlements/components/settlement-list.tsx:27,42` combine availability or eligibility with display. Extract only decisions that change permitted actions or accounting. Keep formatting local. Verify zero, no history, mixed currencies, unavailable rates and net zero with outstanding pairs.
- [ ] Compare `expenses/components/saved-expense-summary.tsx:7–17` with `groups/components/ledger-expense-row.tsx:16–27`. Reuse paid/share lookup and the current net-effect calculation. Preserve signs and distinguish an individual expense from total debt. Test paid ₹800 with own share ₹800, paid ₹800 for another person, a refund and a separate repayment. Only the last is a settlement.

### 10 · Drafts and forms

- [ ] `expenses/components/expense-form.tsx:39–108`, `split-picker.tsx:41–65`, `payer-picker.tsx:33 onward` and `expenses/hooks/use-expense-draft.ts:132–200,217 onward` share responsibility for draft validity, preview and saving. Use the existing pure split and payer utilities with one authoritative draft. Separate preview validation, pending submission and navigation protection. A payer and a participant are independent roles.
- [ ] Test equal, exact, percentage and share splits, remainder distribution, multiple payers, removed members, zero inputs, changed currency, cancellation and double save. Paid and allocated totals must each equal the expense in exact currency units.
- [ ] Keep React Hook Form and Zod at form boundaries. Move transformations that decide the saved record into named feature functions. Keep field focus, open picker state and display-only labels local. Avoid copying the entire remote record into another store.

### 11 · Routes and platform actions

- [ ] Review the route parameter index below and `expenses/components/expense-route.tsx:14`. Keep reading route values and navigating in routes. Validate identifiers, allowed combinations and defaults in the owning feature. Test missing, repeated, malformed and stale links. Never send invalid identifiers to a query.
- [ ] `src/app/callback.tsx:8–37` owns callback processing and duplicate protection. Put async session work in auth, return the next navigation state and consume a callback once. Check cold start, warm start, repeated link, cancelled recovery and account change.
- [ ] `src/app/(app)/vault/unlock.tsx:25–31` coordinates prompting. Keep biometric eligibility, cancellation and single-prompt policy in vault. Check return from background, manual unlock and denial. Review Back behavior in setup, recovery, card editing and statement review only where dismissing would lose pending work.
- [ ] `releases/components/release-details.tsx:34–45`, `split/invitations/components/open-invite.tsx:29` and `split/settlements/components/payment-reminder.tsx:13–17` invoke platform actions. Keep the user gesture explicit. Move validation, error handling, repeated-tap prevention and multi-step work into existing hooks where needed. Test invalid URL, unavailable handler, empty clipboard and cancelled share. Never auto-read clipboard contents.

## Remaining feature and integration work

### 12 · Cards, camera, NFC and bills

- [ ] `cards/hooks/use-card-form.ts:122–151` merges scanned fields, resets CVV and optional values and writes into an editable form. Extract a small pure merge decision. Preserve intentional clearing when switching cards and manual edits made while waiting. Recheck latest input before BIN prefill. Test partial scans, previous card data, manual issuer edits, stale results, horizontal and vertical scans and unchanged NFC behavior.
- [ ] `cards/components/card-list-item.tsx:24`, `card-details-view.tsx:49–54`, `src/app/(app)/cards/saved.tsx:21–24` and `bills/bill-schedule.ts:33–35,48` rely on due-day data. `cards.schemas.ts:83–85` already constrains credit cards. Check the validated invariant before extracting a shared rule. Keep scheduling with bills. Verify debit cards, missing legacy fields, month end, February and timezone changes.
- [ ] `modules/card-camera/android/src/main/java/expo/modules/cardcamera/CardCameraView.kt:88,127` and `cards/camera/use-card-camera.ts:83–101` need device verification of late recognition after detach, camera release, cancellation and fallback. Check the documented NFC import exception before touching it. No raw card data in logs, fixtures or screenshots.

### 13 · Data volume, cancellation and stale reads

- [ ] `statements/services/statements.service.ts:174–201,235–262` reads sets of encrypted rows, orders by period end and retrieves full rows for conflict checks. `cards/services/cards.service.ts:123–151` also needs a row-limit check. **Risk** a result beyond the configured API limit is incomplete. Inspect real query bounds with synthetic data. Add deterministic ordering with a unique tie-breaker and bounded pages where needed. Select only necessary columns for conflict checks. A TypeScript returns annotation cannot validate network data.
- [ ] `statements/hooks/use-readable-statements.ts:13–31` decrypts the collection. `split/purchases/hooks/use-card-purchases.ts:19–30` derives purchases again. Measure work with a long history and unrelated rerenders. Reduce unnecessary work without putting plaintext in a persistent cache. Verify lock and account switch discard previous results.
- [ ] Review `cards/hooks/use-cards.ts:10–18`, `statements/hooks/use-statements.ts:19 onward`, `use-saved-statement-password.ts:15–17` and `cards/services/bin-lookup.service.ts:28–42` for missing cancellation or bounds. Compare `split/shared/request.ts`. Propagate the [TanStack query signal](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation) where supported, bound waits and ignore stale completions elsewhere. Never retry an uncertain write blindly.
- [ ] `use-readable-statements.ts:30` and `use-statement-history.ts:17` can hide errors when data already exists. Keep permitted cached rows with a separate stale indication and retry. Verify offline refresh, empty results, rejected access and successful recovery.

### 14 · Analytics, auth, vault, profile and releases

- [ ] `analytics/components/shared-spending.tsx:19–37` builds the summary and maps data. Keep row rendering there and prepare financial totals in the analytics hook using existing utilities. `analytics/components/split-trend.tsx:12–26` derives change from previousShare. Compare `analytics/hooks/use-split-spending.ts:84`. Preserve unavailable comparison for all-time and distinguish previous zero from missing. Test partial months, refunds and multiple currencies.
- [ ] `vault/providers/vault-provider.tsx:58–318` combines session state, loading, locking, creation, unlock, biometrics and recovery. Review seams around 115, 138, 163, 182, 207, 227 and 268. Keep one key owner. Extract one operation at a time only with lifecycle tests. Do not change cryptography, stored payloads, key derivation or native storage as cleanup. Verify cancellation, background masking, lock during unlock, recovery failure and account change.
- [ ] `releases/hooks/use-version-tracking.ts:14–29` and `releases/services/releases.service.ts:45–63` treat tracking as best effort. Decide whether failures should retry on a later session. Keep sign-in independent, bound retries and log only safe categories. Test same app version with different build numbers, bundled versus OTA launch and a switched user.
- [ ] Profile and theme have no confirmed comparable financial rule leak in this pass. Check settings-row accessibility, theme parsing and storage guards in the index. Verify logout, rapid appearance changes, saved palette fallback, contrast and large text when touching them.

## Service contracts and backend

### 15 · Standardize one write at a time

- [ ] Start with `split/balances/services/balances.service.ts:40–59` and `hooks/use-balances.ts:33–46`. Replace status-string interpretation with a discriminated success or known refusal. Follow `split/settlements/services/settlements.service.ts:20–63`. Keep unknown transport outcomes distinct. Test all known codes, unexpected responses, timeout and success.
- [ ] Compare `groups.service.ts:121–124`, `group-lifecycle.service.ts:8–12` and `split/shared/rejection.ts`. Map repeated database codes once. Check thrown failures in `comments.service.ts:50–54` and raw outcomes in `invitations.service.ts:23,34–74`. Keep tokens out of mutation caches and never branch on display copy.
- [ ] Review `cards.service.ts:141–178`, `statements.service.ts:265 onward`, `merchant-preferences.service.ts:84`, `statement-settings.service.ts:66–73`, `vault.service.ts:61,93` and `auth.service.ts:20–38`. Separate record-or-throw writes, unchecked database shapes and SDK message handling. Prefer stable error codes and guarded responses. Migrate callers and tests together. Keep ordinary query errors compatible with TanStack Query.
- [ ] Apply the same review to each service in the inventory. For writes use `{ ok: true, … }` or `{ ok: false, error }` with typed reasons. Preserve existing wire formats and translate at the boundary. Avoid a universal service wrapper.

### 16 · Database and Edge Function checks

- [ ] Read migrations in order. Check replacements in `20270103080000_split_currencies.sql` around 13, 108, 241 and 289 before changing earlier rules. Inspect reversal, comment, removal and deletion functions in `20261230080000_split_group_lifecycle.sql` around 610, 637, 660, 673 and 712. Document whether repeats return an earlier result by request ID or merely rely on current state. This is a verification task, not a confirmed authorization defect.
- [ ] For each shared write verify authenticated actor, membership, consistent lock order, request replay, expected revision, validated values and exactly one atomic activity event. Test anonymous, unrelated, former member, owner, concurrent and repeated requests locally. Check grants, RLS and locked search paths against [Supabase database functions](https://supabase.com/docs/guides/database/functions). Use a new migration with compatibility and recovery steps.
- [ ] `supabase/functions/bin-lookup/index.ts:133–146,166–198,227 onward` bounds the provider request and maps its response. Check cached casts and malformed provider data. Several failures become found=false. Decide whether callers need a distinct temporary outage while preserving manual entry. Verify unauthorized, malformed, timeout, 404, rate limit, cache failure and success. Keep safe status-only diagnostics.
- [ ] `.github/workflows/check.yml` covers the app check. Verify SQL and Edge behavior separately. No checked-in SQL test suite surfaced in this inventory. Prefer focused local integration checks before extending CI. Consider a narrow lint restriction for runtime service imports in ordinary feature components. Allow type imports and documented composition roots.

## File-level review index

Line markers below are review candidates. Multiple occurrences on a line share a marker. The inventory at the end includes files with no flagged pattern. A match alone does not justify editing a file.

### Query retries in 21 TSX files

Separate multi-query and pagination decisions from simple retry wiring. See 03, 07 and 08.

- `src/features/split/balances/components/balance-summary.tsx` · 42
- `src/features/split/balances/components/group-balances.tsx` · 35, 58
- `src/features/split/expenses/components/expense-comments.tsx` · 97
- `src/features/split/expenses/components/expense-conflict.tsx` · 37
- `src/features/split/expenses/components/expense-history.tsx` · 60
- `src/features/split/expenses/components/expense-loader.tsx` · 39, 40, 68
- `src/features/split/expenses/components/expense-refund.tsx` · 22
- `src/features/split/expenses/components/ledger-picker.tsx` · 66, 67
- `src/features/split/expenses/components/saved-expense.tsx` · 32, 33
- `src/features/split/friends/components/friend-loader.tsx` · 26
- `src/features/split/groups/components/group-activity.tsx` · 33
- `src/features/split/groups/components/group-list.tsx` · 35
- `src/features/split/groups/components/group-loader.tsx` · 29
- `src/features/split/groups/components/member-details.tsx` · 32
- `src/features/split/invitations/components/invitation-list.tsx` · 26
- `src/features/split/invitations/components/member-list.tsx` · 23
- `src/features/split/recurring/components/recurring-bills.tsx` · 27
- `src/features/split/settlements/components/payment-details.tsx` · 33, 60
- `src/features/split/settlements/components/record-payment.tsx` · 30
- `src/features/split/settlements/components/settlement-list.tsx` · 36
- `src/features/split/shared/history-list.tsx` · 88

### Route and expense parameter guards

Check ownership and malformed values as described in 11.

- `src/app/(app)/split/expenses/choose.tsx` · 7
- `src/app/(app)/split/expenses/new.tsx` · 17
- `src/app/(app)/split/search.tsx` · 9
- `src/app/(app)/split/settlements/[paymentId].tsx` · 12
- `src/app/(app)/split/settlements/choose.tsx` · 11
- `src/app/(app)/split/settlements/history.tsx` · 11
- `src/app/(app)/split/settlements/new.tsx` · 11
- `src/features/split/expenses/components/expense-route.tsx` · 14

### Legacy non-null assertions

Prove the invariant or add explicit handling for missing values. Avoid silently substituting zero or empty text. Never expand eslint-suppressions.json. After removing recorded assertions run `npx eslint . --prune-suppressions`.

- `src/components/ui/tab-bar.tsx` · 28
- `src/features/analytics/hooks/use-category-colors.ts` · 9
- `src/features/analytics/utils/aggregate.ts` · 42
- `src/features/analytics/utils/coverage.ts` · 9
- `src/features/bills/bill-schedule.ts` · 35, 54
- `src/features/cards/cards.schemas.ts` · 83
- `src/features/cards/utils/card-format.ts` · 25
- `src/features/statements/parsing/statement-rows.ts` · 135
- `src/features/statements/utils/categories.ts` · 20
- `src/features/statements/utils/money.ts` · 57, 69
- `src/features/statements/utils/statement-date.ts` · 28, 32, 33, 38
- `src/features/vault/security/vault-crypto.ts` · 74
- `src/theme/utils/custom-color.ts` · 5, 17
- `src/utils/date.ts` · 51
- `src/utils/format.ts` · 33

### Casts

Check runtime data, optional IDs and native return values first. Prefer narrowing or an existing schema. Retain a documented adapter cast when its invariant is established.

- `src/features/analytics/hooks/use-analytics-transactions.ts` · 19
- `src/features/auth/utils/auth.utils.ts` · 41
- `src/features/cards/nfc/nfc-reader.ts` · 11
- `src/features/split/balances/hooks/use-balances.ts` · 25
- `src/features/split/expenses/hooks/use-comments.ts` · 18
- `src/features/split/expenses/hooks/use-expenses.ts` · 43
- `src/features/split/groups/hooks/use-groups.ts` · 21, 33, 47
- `src/features/split/search/hooks/use-expense-search.ts` · 13
- `src/features/split/search/utils/search-options.ts` · 25
- `src/features/split/settlements/hooks/use-settlements.ts` · 22
- `src/features/split/shared/currencies.ts` · 34
- `src/features/statements/services/merchant-preferences.service.ts` · 84
- `src/features/statements/services/statements.service.ts` · 167, 172
- `src/lib/auth-storage.ts` · 107, 133
- `src/lib/pkce-crypto.ts` · 21, 26, 43
- `supabase/functions/bin-lookup/index.ts` · 174

### Inline JSX text and labels

Move repeated feature copy into its existing messages module. Keep formatting and rules outside messages. Inspect accessibility labels separately. Exclude fixed platform identifiers and intentional typography.

- `src/app/(app)/(tabs)/bills.tsx` · 48
- `src/app/(app)/(tabs)/home.tsx` · 58
- `src/app/(app)/_layout.tsx` · 21, 27, 28, 30
- `src/app/(app)/cards/saved.tsx` · 32, 41, 43
- `src/app/(app)/vault/recover.tsx` · 44, 49, 58, 63, 66, 75, 91, 95, 100
- `src/app/(app)/vault/setup.tsx` · 47, 52, 68, 73, 82, 87, 90, 98, 105
- `src/app/(app)/vault/unlock.tsx` · 42, 47, 49, 60, 67, 73
- `src/app/(auth)/forgot-password.tsx` · 29, 45
- `src/app/(auth)/login.tsx` · 26, 38, 46
- `src/app/(auth)/signup.tsx` · 33, 51, 55, 59, 67, 79
- `src/app/(auth)/welcome.tsx` · 37, 48, 49, 52, 55, 57
- `src/app/_layout.tsx` · 44
- `src/app/callback.tsx` · 46, 56, 57
- `src/app/index.tsx` · 9
- `src/app/reset-password.tsx` · 30, 49, 62, 67, 70
- `src/components/ui/back-button.tsx` · 14
- `src/components/ui/bottom-sheet.tsx` · 25
- `src/features/cards/components/card-form.tsx` · 51, 55, 71, 75, 79, 89, 93, 99, 107, 112, 128, 152, 156, 164, 177, 181, 187, 206, 219, 225, 229
- `src/features/cards/components/card-refresh-notice.tsx` · 12
- `src/features/cards/components/wallet-header.tsx` · 35, 44
- `src/features/cards/nfc/card-nfc-sheet.tsx` · 23
- `src/features/vault/components/recovery-key-card.tsx` · 29

### Functions over the 150-line review threshold

Each entry gives start, approximate span and symbol. Split only where two independent jobs exist. For PDF host code edit the maintained source and follow the generator workflow.

- `scripts/pdf-host/pdf-host.js` · 8,213,callback
- `src/features/cards/components/card-details-view.tsx` · 30,167,CardDetailsView
- `src/features/cards/components/card-form.tsx` · 27,244,CardForm
- `src/features/cards/hooks/use-card-form.ts` · 62,162,useCardForm
- `src/features/split/expenses/components/expense-form.tsx` · 39,207,ExpenseForm
- `src/features/split/expenses/hooks/use-expense-draft.ts` · 41,240,useExpenseDraft
- `src/features/statements/hooks/use-statement-review.ts` · 54,195,useStatementReview
- `src/features/vault/providers/vault-provider.tsx` · 58,261,VaultProvider

### Memoization

Preserve callback stability needed by focus effects, providers and native subscriptions. Profile before adding or removing performance caching.

- `src/features/cards/hooks/use-card-details.ts` · 32
- `src/features/cards/hooks/use-card-form.ts` · 122
- `src/features/cards/nfc/use-card-nfc.ts` · 33, 40, 73
- `src/features/vault/providers/vault-provider.tsx` · 66, 138
- `src/theme/card-surface.tsx` · 9, 13
- `src/theme/theme-provider.tsx` · 26

### Logging

Confirm only safe categories or stages reach logs even on exceptions. Build output and runtime logging have different audiences.

- `scripts/build-pdf-host.mjs` · 52
- `src/features/bills/hooks/use-reminder-sync.ts` · 45
- `src/features/vault/security/vault-key-storage.ts` · 100, 104
- `src/lib/notifications.ts` · 46
- `supabase/functions/bin-lookup/index.ts` · 166, 176, 195, 198, 259

### Form protection

Check what data is visible before adding sensitive handling. Welcome and ordinary group metadata are different from passwords or recovery secrets.

- `src/app/(auth)/forgot-password.tsx` · 14
- `src/app/(auth)/welcome.tsx` · 13
- `src/features/split/groups/components/group-form.tsx` · 24

### Accessible naming

Check the computed accessible name from child content and screen-reader behavior before adding another label.

- `src/components/ui/settings-row.tsx` · 28

### Index keys

Static meter positions may be stable. Check release-note reordering before changing keys.

- `src/features/auth/components/password-strength-meter.tsx` · 34
- `src/features/releases/components/release-details.tsx` · 71

### Sibling import

Use a relative sibling import for balances in format-balance.ts.

- `src/features/split/balances/utils/format-balance.ts` · 2

### Local exception

Verify the native package loading constraint and keep the exception narrowly justified.

- `src/features/cards/nfc/nfc-reader.ts` · 10

## Coverage by directory

675 tracked source, configuration and documentation paths in the scan. Includes 502 non-test TypeScript files under src, 257 TSX files and 22 migrations. Generated files are listed for traceability only. Use this list to locate callers and adjacent tests when working through the backlog.

- `.agents/skills/card-wallet-coding` — `SKILL.md`, `best-practices.md`
- `.claude` — `launch.json`, `settings.json`
- `.github/workflows` — `check.yml`
- `.` — `.prettierrc.json`, `AGENTS.md`, `README.md`, `app.json`, `babel.config.js`, `components.json`, `eas.json`, `eslint-suppressions.json`, `eslint.config.js`, `global.css`, `metro.config.js`, `nativewind-env.d.ts`, `package-lock.json`, `package.json`, `postcss.config.mjs`, `tsconfig.json`
- `.vscode` — `extensions.json`, `settings.json`
- `docs/architecture` — `architecture.md`
- `docs` — `auth-setup.md`
- `docs/features` — `analytics-plan.md`, `split-impleentation.md`, `split-tracker.md`
- `modules/card-camera/android` — `build.gradle`
- `modules/card-camera/android/src/main` — `AndroidManifest.xml`
- `modules/card-camera/android/src/main/java/expo/modules/cardcamera` — `CardCameraModule.kt`, `CardCameraView.kt`
- `modules/card-camera` — `expo-module.config.json`
- `plugins` — `with-preview-apk.js`
- `scripts` — `build-pdf-host.mjs`
- `scripts/pdf-host` — `pdf-host.js`
- `src/app/(app)/(tabs)` — `_layout.tsx`, `analytics.tsx`, `bills.tsx`, `home.tsx`, `profile.tsx`, `split.tsx`
- `src/app/(app)` — `_layout.tsx`, `release.tsx`
- `src/app/(app)/analytics` — `breakdown.tsx`, `split.tsx`, `transactions.tsx`
- `src/app/(app)/analytics/cards` — `[cardId].tsx`
- `src/app/(app)/cards` — `[cardId].tsx`, `add.tsx`, `saved.tsx`
- `src/app/(app)/cards/edit` — `[cardId].tsx`
- `src/app/(app)/split/expenses` — `[expenseId].tsx`, `choose.tsx`, `new.tsx`
- `src/app/(app)/split/expenses/comments` — `[expenseId].tsx`
- `src/app/(app)/split/expenses/delete` — `[expenseId].tsx`
- `src/app/(app)/split/expenses/edit` — `[expenseId].tsx`
- `src/app/(app)/split/expenses/history` — `[expenseId].tsx`
- `src/app/(app)/split/expenses/refund` — `[expenseId].tsx`
- `src/app/(app)/split/friends` — `[friendId].tsx`
- `src/app/(app)/split/friends/balances` — `[friendId].tsx`
- `src/app/(app)/split/groups` — `[groupId].tsx`, `new.tsx`, `past.tsx`
- `src/app/(app)/split/groups/balances` — `[groupId].tsx`
- `src/app/(app)/split/groups/delete` — `[groupId].tsx`
- `src/app/(app)/split/groups/edit` — `[groupId].tsx`
- `src/app/(app)/split/groups/leave` — `[groupId].tsx`
- `src/app/(app)/split/groups/member` — `[memberId].tsx`
- `src/app/(app)/split/purchases` — `[source].tsx`, `choose.tsx`
- `src/app/(app)/split/purchases/card` — `[cardId].tsx`
- `src/app/(app)/split` — `search.tsx`
- `src/app/(app)/split/settlements` — `[paymentId].tsx`, `choose.tsx`, `history.tsx`, `new.tsx`
- `src/app/(app)/statements` — `[statementId].tsx`, `import.tsx`
- `src/app/(app)/vault` — `recover.tsx`, `setup.tsx`, `unlock.tsx`
- `src/app/(auth)` — `_layout.tsx`, `forgot-password.tsx`, `intro.tsx`, `login.tsx`, `signup.tsx`, `welcome.tsx`
- `src/app` — `+native-intent.ts`, `_layout.tsx`, `callback.tsx`, `index.tsx`, `reset-password.tsx`
- `src/components/ui` — `accent-text.tsx`, `back-button.tsx`, `bottom-sheet.tsx`, `button.tsx`, `checkbox.tsx`, `chip.tsx`, `confirm-sheet.tsx`, `field-label.tsx`, `form-field.tsx`, `form-screen.tsx`, `input.tsx`, `notice.tsx`, `screen-actions.tsx`, `screen-capture-guard.tsx`, `screen-heading.tsx`, `screen.tsx`, `segmented-control.tsx`, `select-field.tsx`, `select-sheet.tsx`, `settings-row.tsx`, `status-screen.tsx`, `tab-bar.tsx`
- `src/features/analytics/__tests__/fixtures` — `analytics.fixture.ts`
- `src/features/analytics/__tests__/utils` — `aggregate.test.ts`, `analytics-transactions.test.ts`, `coverage.test.ts`, `group-by-date.test.ts`, `month-summary.test.ts`, `months.test.ts`, `periods.test.ts`, `shared-spending.test.ts`, `split-spending.test.ts`
- `src/features/analytics` — `analytics.constants.ts`, `analytics.messages.ts`, `analytics.types.ts`
- `src/features/analytics/components` — `analytics-dashboard-view.tsx`, `analytics-load-state.tsx`, `analytics-transactions-view.tsx`, `breakdown-row.tsx`, `card-analytics-view.tsx`, `card-spend-row.tsx`, `card-spending.tsx`, `category-spend-row.tsx`, `donut-chart.tsx`, `period-button.tsx`, `shared-spend-row.tsx`, `shared-spending.tsx`, `spend-trend-bars.tsx`, `spending-breakdown-view.tsx`, `spending-summary-card.tsx`, `split-categories.tsx`, `split-spending-content.tsx`, `split-spending-view.tsx`, `split-totals.tsx`, `split-trend.tsx`
- `src/features/analytics/hooks` — `use-analytics-dashboard.ts`, `use-analytics-data.ts`, `use-analytics-transactions.ts`, `use-card-analytics.ts`, `use-category-colors.ts`, `use-spending-breakdown.ts`, `use-split-category-colors.ts`, `use-split-spending.ts`
- `src/features/analytics/utils` — `aggregate.ts`, `analytics-transactions.ts`, `coverage.ts`, `group-by-date.ts`, `month-summary.ts`, `months.ts`, `periods.ts`, `shared-spending.ts`, `split-spending.ts`
- `src/features/auth/__tests__` — `auth.schemas.test.ts`
- `src/features/auth/__tests__/services` — `auth.service.test.ts`
- `src/features/auth/__tests__/utils` — `auth-errors.test.ts`, `auth.utils.test.ts`
- `src/features/auth` — `auth.constants.ts`, `auth.messages.ts`, `auth.schemas.ts`, `auth.types.ts`
- `src/features/auth/components` — `auth-footer.tsx`, `password-strength-meter.tsx`
- `src/features/auth/hooks` — `use-auth.ts`, `use-forgot-password-form.ts`, `use-login-form.ts`, `use-reset-password-form.ts`, `use-sign-out.ts`, `use-sign-up-form.ts`, `use-supabase-auto-refresh.ts`, `use-user-identity.ts`
- `src/features/auth/providers` — `auth-provider.tsx`
- `src/features/auth/services` — `auth.service.ts`
- `src/features/auth/utils` — `auth-errors.ts`, `auth.utils.ts`
- `src/features/bills/__tests__` — `bill-reminders.test.ts`, `bill-schedule.test.ts`
- `src/features/bills` — `bill-reminders.ts`, `bill-schedule.ts`, `bills.constants.ts`, `bills.messages.ts`
- `src/features/bills/components` — `bill-reminder-note.tsx`, `bill-row.tsx`, `upcoming-bill-banner.tsx`
- `src/features/bills/hooks` — `use-bill-date.ts`, `use-bill-reminder-sync.ts`, `use-bills.ts`, `use-reminder-sync.ts`
- `src/features/cards/__tests__/camera` — `parse-card-text.test.ts`
- `src/features/cards/__tests__` — `cards.messages.test.ts`, `cards.schemas.test.ts`, `network-logos.test.ts`
- `src/features/cards/__tests__/hooks` — `use-card-mutations.test.ts`
- `src/features/cards/__tests__/nfc` — `emv-reader.test.ts`, `nfc-reader.test.ts`
- `src/features/cards/__tests__/services` — `bin-lookup.service.test.ts`, `cards.service.test.ts`
- `src/features/cards/__tests__/utils` — `bin-prefill.test.ts`, `card-expiry.test.ts`, `card-format.test.ts`, `card-number.test.ts`
- `src/features/cards/assets` — `README.md`, `network-logos.json`
- `src/features/cards/camera` — `camera.messages.ts`, `camera.types.ts`, `card-camera-screen.tsx`, `card-camera-sheet.tsx`, `card-camera-view.ts`, `parse-card-text.ts`, `use-card-camera.ts`, `vertical-card-number.ts`
- `src/features/cards` — `cards.constants.ts`, `cards.messages.ts`, `cards.schemas.ts`, `cards.types.ts`
- `src/features/cards/components` — `card-color-picker.tsx`, `card-detail-row.tsx`, `card-details-view.tsx`, `card-face.tsx`, `card-form-screen.tsx`, `card-form.tsx`, `card-list-item.tsx`, `card-preview.tsx`, `card-refresh-notice.tsx`, `card-status-screen.tsx`, `copy-button.tsx`, `edit-card-form.tsx`, `empty-vault.tsx`, `network-mark.tsx`, `success-mark.tsx`, `wallet-header.tsx`, `wallet-stats.tsx`
- `src/features/cards/hooks` — `use-bin-lookup.ts`, `use-card-details.ts`, `use-card-face-details.ts`, `use-card-form.ts`, `use-card-mutations.ts`, `use-card-secrets.ts`, `use-cards.ts`, `use-copy-card-detail.ts`, `use-wallet-home.ts`
- `src/features/cards/nfc` — `card-nfc-sheet.tsx`, `emv-reader.ts`, `nfc-reader.ts`, `use-card-nfc.ts`
- `src/features/cards/services` — `bin-lookup.service.ts`, `cards.service.ts`
- `src/features/cards/utils` — `bin-prefill.ts`, `card-expiry.ts`, `card-format.ts`, `card-number.ts`
- `src/features/profile/__tests__/utils` — `app-version.test.ts`
- `src/features/profile/components` — `accent-color-option.tsx`, `appearance-sheet.tsx`, `custom-color-input.tsx`, `display-mode-option.tsx`
- `src/features/profile/hooks` — `use-appearance.ts`, `use-profile.ts`
- `src/features/profile` — `profile.messages.ts`
- `src/features/profile/utils` — `app-version.ts`
- `src/features/releases/__tests__/services` — `releases.service.test.ts`
- `src/features/releases/__tests__/utils` — `compare-version.test.ts`, `download-url.test.ts`
- `src/features/releases/components` — `release-details.tsx`, `update-banner.tsx`
- `src/features/releases/hooks` — `use-app-update.ts`, `use-version-tracking.ts`
- `src/features/releases` — `releases.messages.ts`
- `src/features/releases/services` — `releases.service.ts`
- `src/features/releases/utils` — `compare-version.ts`, `download-url.ts`
- `src/features/split/balances/__tests__/services` — `balances.service.test.ts`
- `src/features/split/balances/__tests__/utils` — `balances.test.ts`, `compact-balance.test.ts`
- `src/features/split/balances` — `balances.messages.ts`, `balances.schemas.ts`
- `src/features/split/balances/components` — `balance-strip.tsx`, `balance-summary.tsx`, `compact-balance-text.tsx`, `currency-balance.tsx`, `group-balance-link.tsx`, `group-balances.tsx`, `other-currency.tsx`, `payment-list.tsx`, `simplify-debts.tsx`
- `src/features/split/balances/hooks` — `use-balances.ts`
- `src/features/split/balances/services` — `balances.service.ts`
- `src/features/split/balances/utils` — `balances.ts`, `compact-balance.ts`, `format-balance.ts`, `simplify-debts.ts`
- `src/features/split/dashboard/components` — `split-dashboard.tsx`
- `src/features/split/dashboard` — `dashboard.messages.ts`
- `src/features/split/expenses/__tests__` — `expenses.schemas.test.ts`
- `src/features/split/expenses/__tests__/hooks` — `use-save-entry.test.ts`
- `src/features/split/expenses/__tests__/services` — `comments.service.test.ts`, `expenses.service.test.ts`
- `src/features/split/expenses/__tests__/utils` — `allocate-shares.test.ts`, `expense-history.test.ts`, `payments.test.ts`, `refunds.test.ts`, `search-currencies.test.ts`, `start-draft.test.ts`
- `src/features/split/expenses/components` — `add-expense-button.tsx`, `amount-field.tsx`, `category-picker.tsx`, `comment-row.tsx`, `currency-picker.tsx`, `default-split.tsx`, `expense-comments.tsx`, `expense-conflict.tsx`, `expense-delete.tsx`, `expense-details.tsx`, `expense-form.tsx`, `expense-heading.tsx`, `expense-history-row.tsx`, `expense-history.tsx`, `expense-links.tsx`, `expense-loader.tsx`, `expense-refund.tsx`, `expense-removed.tsx`, `expense-review.tsx`, `expense-route.tsx`, `expense-row.tsx`, `expense-summary.tsx`, `ledger-picker.tsx`, `participant-picker.tsx`, `payer-picker.tsx`, `refund-form.tsx`, `saved-expense-summary.tsx`, `saved-expense.tsx`, `split-picker.tsx`, `trash-badge.tsx`
- `src/features/split/expenses` — `expenses.constants.ts`, `expenses.messages.ts`, `expenses.schemas.ts`, `expenses.types.ts`
- `src/features/split/expenses/hooks` — `use-comments.ts`, `use-expense-draft.ts`, `use-expenses.ts`, `use-save-entry.ts`
- `src/features/split/expenses/services` — `comments.service.ts`, `expenses.service.ts`
- `src/features/split/expenses/utils` — `allocate-shares.ts`, `expense-history.ts`, `payments.ts`, `refunds.ts`, `search-currencies.ts`, `start-draft.ts`
- `src/features/split/friends/assets` — `friend-art.ts`
- `src/features/split/friends/components` — `block-friend-sheet.tsx`, `friend-balance-link.tsx`, `friend-balances.tsx`, `friend-expense-row.tsx`, `friend-initials.tsx`, `friend-ledger.tsx`, `friend-loader.tsx`, `friend-row.tsx`, `friends-list.tsx`
- `src/features/split/groups/__tests__` — `groups.schemas.test.ts`
- `src/features/split/groups/__tests__/services` — `group-lifecycle.service.test.ts`, `groups.service.test.ts`
- `src/features/split/groups/__tests__/utils` — `describe-event.test.ts`, `trip-date.test.ts`
- `src/features/split/groups/assets` — `couple-art.ts`, `home-art.ts`, `other-art.ts`, `trip-art.ts`
- `src/features/split/groups/components` — `activity-row.tsx`, `group-activity.tsx`, `group-cover.tsx`, `group-delete.tsx`, `group-form.tsx`, `group-ledger.tsx`, `group-list.tsx`, `group-loader.tsx`, `group-removed.tsx`, `group-row.tsx`, `leave-group.tsx`, `ledger-expense-row.tsx`, `ledger-header.tsx`, `ledger-settings.tsx`, `member-details.tsx`, `past-groups.tsx`, `remove-member-sheet.tsx`, `trip-date-field.tsx`
- `src/features/split/groups` — `groups.constants.ts`, `groups.messages.ts`, `groups.schemas.ts`
- `src/features/split/groups/hooks` — `use-group-action.ts`, `use-group-form.ts`, `use-groups.ts`
- `src/features/split/groups/services` — `group-lifecycle.service.ts`, `groups.service.ts`
- `src/features/split/groups/utils` — `describe-event.ts`, `trip-date.ts`
- `src/features/split/invitations/__tests__/services` — `invitations.service.test.ts`
- `src/features/split/invitations/__tests__/utils` — `invite-link.test.ts`
- `src/features/split/invitations/components` — `invitation-host.tsx`, `invitation-list.tsx`, `invitation-review.tsx`, `invite-button.tsx`, `invite-sheet.tsx`, `member-list.tsx`, `open-invite.tsx`
- `src/features/split/invitations/hooks` — `use-invitations.ts`, `use-issue-invite.ts`
- `src/features/split/invitations` — `invitations.messages.ts`, `invitations.schemas.ts`
- `src/features/split/invitations/services` — `invitations.service.ts`
- `src/features/split/invitations/utils` — `invite-link.ts`
- `src/features/split/purchases/__tests__/services` — `purchases.service.test.ts`
- `src/features/split/purchases/__tests__/utils` — `card-purchases.test.ts`
- `src/features/split/purchases/components` — `privacy-line.tsx`, `purchase-cards.tsx`, `purchase-details.tsx`, `purchase-list.tsx`, `purchase-loader.tsx`, `purchase-row.tsx`, `purchase-shared.tsx`, `purchases-loader.tsx`
- `src/features/split/purchases/hooks` — `use-card-purchases.ts`
- `src/features/split/purchases` — `purchases.constants.ts`, `purchases.messages.ts`, `purchases.schemas.ts`, `purchases.types.ts`
- `src/features/split/purchases/services` — `purchases.service.ts`
- `src/features/split/purchases/utils` — `card-purchases.ts`
- `src/features/split/recurring/__tests__/services` — `recurring.service.test.ts`
- `src/features/split/recurring/__tests__/utils` — `shared-reminders.test.ts`
- `src/features/split/recurring/components` — `recurring-bill-row.tsx`, `recurring-bills.tsx`, `repeat-field.tsx`
- `src/features/split/recurring/hooks` — `use-recurring-bills.ts`, `use-shared-bill-reminders.ts`
- `src/features/split/recurring` — `recurring.constants.ts`, `recurring.messages.ts`, `recurring.schemas.ts`
- `src/features/split/recurring/services` — `recurring.service.ts`
- `src/features/split/recurring/utils` — `bill-dates.ts`, `shared-reminders.ts`
- `src/features/split/search/__tests__/services` — `search.service.test.ts`
- `src/features/split/search/__tests__/utils` — `search-options.test.ts`, `search-query.test.ts`
- `src/features/split/search/components` — `expense-search.tsx`, `search-filter-form.tsx`
- `src/features/split/search/hooks` — `use-expense-search.ts`, `use-search-options.ts`
- `src/features/split/search` — `search.messages.ts`, `search.schemas.ts`
- `src/features/split/search/services` — `search.service.ts`
- `src/features/split/search/utils` — `search-options.ts`, `search-query.ts`
- `src/features/split/settlements/__tests__/hooks` — `use-settlements.test.ts`
- `src/features/split/settlements/__tests__/services` — `settlements.service.test.ts`
- `src/features/split/settlements/__tests__/utils` — `settlements.test.ts`
- `src/features/split/settlements/components` — `payment-details.tsx`, `payment-editor.tsx`, `payment-history.tsx`, `payment-receipt.tsx`, `payment-reminder.tsx`, `record-payment.tsx`, `settlement-list.tsx`
- `src/features/split/settlements/hooks` — `use-settlements.ts`
- `src/features/split/settlements/services` — `settlements.service.ts`
- `src/features/split/settlements` — `settlements.messages.ts`, `settlements.schemas.ts`
- `src/features/split/settlements/utils` — `settlements.ts`
- `src/features/split/shared/__tests__` — `cover-shades.test.ts`, `expense-month.test.ts`, `money.test.ts`, `use-split-realtime.test.ts`
- `src/features/split/shared` — `compact-row.tsx`, `cover-picture.tsx`, `cover-shades.ts`, `currencies.ts`, `dated-expense-row.tsx`, `expense-month.ts`, `expense-query.ts`, `history-list.tsx`, `ledger-cover.tsx`, `money.ts`, `rejection.ts`, `request.ts`, `use-split-action.ts`, `use-split-realtime.ts`, `use-split-user.ts`
- `src/features/split/spending/__tests__/services` — `spending.service.test.ts`
- `src/features/split/spending/hooks` — `use-spending.ts`
- `src/features/split/spending/services` — `spending.service.ts`
- `src/features/split/spending` — `spending.schemas.ts`
- `src/features/statements/__tests__/fixtures` — `column-statement.fixture.ts`, `inline-statement.fixture.ts`, `stacked-statement.fixture.ts`
- `src/features/statements/__tests__/hooks` — `statement-query-keys.test.ts`
- `src/features/statements/__tests__/parsing` — `parse-statement.test.ts`, `statement-summary.test.ts`, `text-lines.test.ts`
- `src/features/statements/__tests__/pdf` — `pdf-bridge.test.ts`, `pdf-extraction-session.test.ts`, `pdf-host.generated.test.ts`
- `src/features/statements/__tests__/services` — `merchant-preferences.service.test.ts`, `statement-settings.service.test.ts`, `statements.service.test.ts`
- `src/features/statements/__tests__` — `statements.schemas.test.ts`
- `src/features/statements/__tests__/utils` — `categories.test.ts`, `classify-transaction.test.ts`, `money.test.ts`, `purchase-source.test.ts`, `reconcile-statement.test.ts`, `retry-save.test.ts`, `statement-date.test.ts`, `statement-file.test.ts`, `statement-fingerprint.test.ts`, `statement-history.test.ts`, `statement-spend.test.ts`, `validate-pdf.test.ts`, `validate-statement.test.ts`
- `src/features/statements/components` — `card-statements-section.tsx`, `statement-card-picker-sheet.tsx`, `statement-card-row.tsx`, `statement-category-sheet.tsx`, `statement-details-view.tsx`, `statement-file-row.tsx`, `statement-history-row.tsx`, `statement-import-intro.tsx`, `statement-import-panel.tsx`, `statement-import-status.tsx`, `statement-password-setting.tsx`, `statement-password-sheet.tsx`, `statement-privacy-note.tsx`, `statement-review.tsx`, `statement-save-result.tsx`, `statement-spend-card.tsx`, `statement-status-screen.tsx`, `statement-transaction-list.tsx`, `statement-transaction-row.tsx`, `statement-warnings.tsx`, `transaction-icons.ts`
- `src/features/statements/hooks` — `statement-query-keys.ts`, `use-category-override.ts`, `use-merchant-preferences.ts`, `use-readable-statements.ts`, `use-saved-statement-password.ts`, `use-statement-details.ts`, `use-statement-file.ts`, `use-statement-history.ts`, `use-statement-import.ts`, `use-statement-password-form.ts`, `use-statement-review.ts`, `use-statements.ts`
- `src/features/statements/parsing` — `parse-statement.ts`, `statement-labels.ts`, `statement-rows.ts`, `statement-summary.ts`, `text-lines.ts`
- `src/features/statements/pdf` — `pdf-bridge.ts`, `pdf-extraction-session.ts`, `pdf-extractor-host.tsx`, `pdf-host.generated.ts`, `pdf.types.ts`, `use-pdf-extractor.ts`
- `src/features/statements/services` — `merchant-preferences.service.ts`, `statement-settings.service.ts`, `statements.service.ts`
- `src/features/statements` — `statements.constants.ts`, `statements.messages.ts`, `statements.schemas.ts`, `statements.types.ts`
- `src/features/statements/utils` — `categories.ts`, `category-rules.ts`, `classify-transaction.ts`, `money.ts`, `purchase-source.ts`, `reconcile-statement.ts`, `retry-save.ts`, `statement-date.ts`, `statement-file.ts`, `statement-fingerprint.ts`, `statement-history.ts`, `statement-spend.ts`, `validate-pdf.ts`, `validate-statement.ts`
- `src/features/vault/__tests__/security` — `vault-crypto.test.ts`, `vault-key-storage.test.ts`, `vault-session.test.ts`
- `src/features/vault/__tests__` — `vault.schemas.test.ts`
- `src/features/vault/components` — `recovery-key-card.tsx`
- `src/features/vault/hooks` — `use-vault-recovery-form.ts`, `use-vault-setup-form.ts`, `use-vault-unlock-form.ts`, `use-vault.ts`
- `src/features/vault/providers` — `vault-provider.tsx`
- `src/features/vault/security` — `vault-crypto.ts`, `vault-key-storage.ts`, `vault-session.ts`
- `src/features/vault/services` — `vault.service.ts`
- `src/features/vault` — `vault.constants.ts`, `vault.messages.ts`, `vault.schemas.ts`, `vault.types.ts`
- `src/lib/__tests__` — `auth-storage.test.ts`, `clipboard.test.ts`, `notifications.test.ts`
- `src/lib` — `auth-storage.ts`, `clipboard.ts`, `env.ts`, `navigation.messages.ts`, `notifications.ts`, `pkce-crypto.ts`, `query-client.ts`, `supabase.ts`, `use-sensitive-screen.ts`
- `src/navigation` — `root-navigator.tsx`
- `src/providers` — `app-providers.tsx`
- `src/theme/__tests__` — `colors.test.ts`, `theme-storage.test.ts`
- `src/theme/__tests__/utils` — `custom-color.test.ts`
- `src/theme` — `card-surface.tsx`, `colors.ts`, `navigation.ts`, `theme-provider.tsx`, `theme-storage.ts`, `theme.types.ts`, `typography.ts`, `use-theme.ts`
- `src/theme/utils` — `custom-color.ts`
- `src/utils/__tests__` — `cn.test.ts`, `date.test.ts`, `form-scroll.test.ts`, `format.test.ts`
- `src/utils` — `cn.ts`, `date.ts`, `form-scroll.ts`, `format.ts`, `use-debounced-value.ts`
- `supabase` — `README.md`, `config.jsonc`
- `supabase/functions/bin-lookup` — `deno.json`, `index.ts`
- `supabase/migrations` — `20261213080000_create_profiles.sql`, `20261213090000_create_vaults.sql`, `20261213100000_create_payment_cards.sql`, `20261213110000_create_bin_cache.sql`, `20261213120000_extend_card_colors.sql`, `20261219100000_create_statements.sql`, `20261220100000_create_merchant_preferences.sql`, `20261221080000_create_app_releases.sql`, `20261222080000_create_split_groups.sql`, `20261223080000_split_invitations.sql`, `20261224080000_deduplicate_split_invitations.sql`, `20261225080000_split_expenses.sql`, `20261226080000_split_realtime.sql`, `20261227080000_split_balances.sql`, `20261228080000_split_settlements.sql`, `20261229080000_split_expense_changes.sql`, `20261230080000_split_group_lifecycle.sql`, `20261231080000_split_friend_expense_rows.sql`, `20270101080000_split_purchase_links.sql`, `20270102080000_split_recurring.sql`, `20270103080000_split_currencies.sql`, `20270104080000_split_spending.sql`
