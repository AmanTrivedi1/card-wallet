# Split implementation plan

[Implementation tracker](./split-tracker.md) · [Splitwise rules](#splitwise-rules) · [Roadmap](#roadmap) · [Architecture](#architecture) · [Data contracts](#data-contracts) · [Build sequence](#build-sequence) · [Verification](#verification) · [Screen map](#screen-map)

## Splitwise rules

Split follows Splitwise. When this plan leaves a product choice open, do what Splitwise does. These rules win over any older wording or prototype screen.

| Topic                      | Rule                                                                                                                            | Basis                                                                                                                                         |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Rights in a group          | No owner or admin. Every active member has the same rights. The creator is kept only as a record.                               | [Splitwise help](https://splitwise.uservoice.com/knowledgebase/articles/264547-can-i-set-a-group-admin-or-set-different-permis)               |
| Edit or delete entries     | Any active member, or either friend outside a group. History shows who changed what.                                            | [Splitwise help](https://splitwise.uservoice.com/knowledgebase/articles/89944-why-can-other-people-edit-or-delete-expenses-that)              |
| Remove a member            | Only when settled in that group. With simplified payments on, their group balance must be zero. With it off, every single debt. | [Splitwise help](https://splitwise.uservoice.com/knowledgebase/articles/386282-why-can-t-i-remove-a-group-member-with-a-non-zero)             |
| Leave a group              | Same balance rule as removal.                                                                                                   | Our choice. No help page found.                                                                                                               |
| Entries of people who left | Locked. They can’t be edited, deleted or reversed until that person is invited back, so nobody gets a debt they can’t see.      | Our choice. No help page found.                                                                                                               |
| Delete a group             | Deletes it for everyone. Any member can delete or restore it. Warn first if anyone still owes money.                            | [Splitwise help](https://splitwise.uservoice.com/knowledgebase/articles/77192-how-do-i-delete-a-group). Who may delete follows from no admin. |
| Hide, archive or owner     | Not built. No Splitwise equivalent found, and there is no owner to change.                                                      | User decision, December 2026                                                                                                                  |
| Simplified payments        | Off by default. Any member can switch it in group settings, for everyone.                                                       | [Splitwise help](https://splitwise.uservoice.com/knowledgebase/articles/107220-what-does-the-simplify-debts-setting-do)                       |
| Comments                   | Members of the ledger can read and write them. People delete only their own.                                                    | Our choice. No help page found.                                                                                                               |

Differences we keep on purpose:

- No ads, daily limits or paid features. Everything built is available to everyone.
- The app records payments and never moves money.
- Statements, cards and vault data stay private. Only reviewed expense details are shared.
- If two people edit at once, the second reviews both versions. Nothing is overwritten silently.

Before starting a phase, check how Splitwise handles it, preferably in its help pages. Some of those pages are old. Add the rule and its link above, or write “Our choice” when no source is found. Ask the user before choosing a different behavior.

## Roadmap

The roadmap below is a proposal. Decide the details for one chunk at a time. Preserve invariants that future chunks depend on. Never create empty modules, tables or dependencies for future work.

| Chunk | Deliverable                                             | Depends on                           |
| ----- | ------------------------------------------------------- | ------------------------------------ |
| 01    | Navigation and real empty states                        | Existing unlocked app                |
| 02    | Create, list and reopen a private group                 | 01, shared data decision             |
| 03    | Members, invitations and direct friendships             | 02                                   |
| 04    | Draft an expense and review participants                | 03                                   |
| 05    | Allocate and save an equal split, then advanced methods | 04                                   |
| 06    | Balances, group totals and optional simplification      | 05                                   |
| 07    | Record and verify settlements                           | 06                                   |
| 08    | Edit, refund, restore, comment and manage groups        | 07                                   |
| 09    | Share a purchase from a private statement               | 05, 08                               |
| 10    | Receipt capture and itemization                         | 05, attachment decision              |
| 11    | Recurring expenses and reminders                        | 05, 08                               |
| 12    | Foreign currency display and conversion                 | 06, 08                               |
| 13    | Search, reports, charts and exports                     | 06, 08                               |
| 14    | Preferences, permissions and notifications              | 03, 07, 08                           |
| 15    | Durable offline writes and conflict review              | 05–08, storage decision              |
| 16    | Direct bank connections, external payment apps and CSV  | 07, 09, provider decisions           |
| 17    | Membership and early access                             | Product decision                     |
| 18    | Cross-feature release review                            | All chunks selected for that release |

**First useful end-to-end milestone:** two accounts join a group, split a meal, see opposite balances, record one repayment and both return to zero. Deliver through 7.3 before starting advanced integrations. Advanced split modes can follow that milestone. Navigation alone is an internal preview.

Before each chunk, read [AGENTS.md](../../AGENTS.md), [coding practices](../../.agents/skills/card-wallet-coding/best-practices.md) and [architecture](../architecture/architecture.md). Review the relevant screens, existing code and tests. Record progress in the [tracker](./split-tracker.md).

## Architecture

### Entry and ownership

- Keep the existing protected stack in `src/app/(app)/_layout.tsx`. Place Split between Bills and Analytics. All five tabs share the existing fixed navigation and themes. No second login, vault, tab provider or Split-only onboarding.
- A deep link may open before login. Resume only the intended destination after authentication and unlock. Revalidate membership or invitation before showing data. Never let an incoming route choose the signed-in identity.
- Auth owns sessions. Vault owns keys and lock state. Statements owns private transactions and PDF parsing. Cards owns card secrets. Bills owns card reminders. Split owns the shared ledger. Analytics may consume a read-only projection of personal shares.
- A route composes a view and hook. A component renders typed props and emits events. A feature hook coordinates form state and queries. A service validates responses and translates errors. Pure utilities own arithmetic. The database enforces permissions and financial invariants even if a client is modified.

```mermaid
flowchart TD
    A[Login or signup] --> V[Existing vault setup or unlock]
    V --> T[Five tabs]
    T --> D[Split dashboard]
    D --> G[Group or direct ledger]
    G --> E[Expense draft]
    P[Selected private purchase] -->|Preview shared fields| E
    R[Reviewed receipt items] --> E
    E --> C[Calculate shares and review]
    C --> M[Authorized atomic write]
    M --> Q[Refresh affected queries]
    Q --> G
    G --> B[Balances by currency]
    B --> S[Record settlement]
    S --> M
```

### Proposed file boundaries

```text
src/app/(app)/(tabs)/split.tsx             Dashboard route
src/app/(app)/split/                      Detail routes added as needed
  groups/[groupId].tsx                    Group ledger
  friends/[friendId].tsx                  Shared expenses by month
  friends/balances/[friendId].tsx         Balances by group
  expenses/new.tsx                        Draft and review flow
  expenses/[expenseId].tsx                Saved expense
  settlements/new.tsx                     Record payment
  reports.tsx                             Shared spending
src/features/split/
  dashboard/  groups/  friends/  expenses/  balances/  settlements/
  activity/  receipts/  recurring/  reports/  preferences/
  shared/                                 Only proven cross-module Split contracts
supabase/migrations/                      Versioned schema, grants, policies and functions
```

For example, add `expenses/components/expense-review.tsx`, `expenses/hooks/use-expense-draft.ts`, `expenses/services/expenses.service.ts`, `expenses/utils/allocate-shares.ts` and `expenses/__tests__/utils/allocate-shares.test.ts` only when each has a real responsibility. Use `expenses.types.ts`, `expenses.schemas.ts`, `expenses.messages.ts` and `expenses.constants.ts` for their respective purposes. Use one component per TSX file, sibling imports with `./` and `@/` across folders. Prefer a single parameterized screen for repeated examples.

| Concern                                 | Owner                                                                | Lifetime                                                   |
| --------------------------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------- |
| Authentication, vault, appearance       | Existing Context providers                                           | Existing lifecycle                                         |
| Groups, entries, balances and activity  | TanStack Query with feature query-key helpers                        | Scope by current account, invalidate on membership changes |
| Input and validation                    | React Hook Form and Zod                                              | Current form                                               |
| Multi-screen draft                      | Local reducer and scoped provider only if separate routes require it | Clear on cancel, save, lock or user change                 |
| Active segment, open sheet, search text | Local component state                                                | Current view                                               |
| Pending offline changes                 | Dedicated encrypted queue in chunk 15                                | Per account and installation                               |

Use the existing query client. No Redux, second cache or new backend service is planned. Query keys start with `["split", userId]` and add resource, ledger ID, filters and currency where relevant. Disable queries until unlocked. Cancel requests and remove sensitive results on lock or sign-out. Never render a previous account’s data while the next query loads. On membership removal, clear that ledger and recheck access. Do not put secrets, draft objects or receipt contents in route parameters.

### Decision gates

| Before | Decision                                                           | Recommended starting point                                                                                                                                                                                                                                        |
| ------ | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 02     | Who can read shared financial data, including the server?          | Document the trust model before saving real data. Server-side validation requires access to amounts. If end-to-end protection is required, resolve group keys, rotation, revocation, recovery and verifiable calculations first. Never reuse personal vault keys. |
| 03     | Can newcomers see earlier expenses? Who may invite, edit or leave? | Explicit acceptance, clear history disclosure and no silent transfer of obligations. Any member may invite or edit. See [Splitwise rules](#splitwise-rules).                                                                                                      |
| 04     | Currency and membership scope                                      | INR initially. Store currency from the first entry. Start with registered participants. Decide how to handle guests before supporting unclaimed shares.                                                                                                           |
| 07     | Who confirms a payment?                                            | Decided. Either participant records or reverses a payment without a second approval. The app never verifies movement of money.                                                                                                                                    |
| 09–12  | Platform permissions, providers and storage                        | Prefer existing local imports. Review each new native dependency, disclosure, offline fallback and release impact before installation.                                                                                                                            |
| 15–17  | Offline retention, payment providers and pricing                   | Decide individually. All basic splitting remains independent of subscriptions or connected banks.                                                                                                                                                                 |

## Data contracts

These are design proposals for later migrations. No SQL changes are part of this document.

Use one ledger ID for a group or a direct pair. A proposed `split_ledgers` table holds both kinds, so direct and group expenses use the same authorization and arithmetic. A direct pair has exactly two distinct members and a unique canonical pair key. Friend status stays separate from historical financial records.

| Proposed table                                    | Minimum fields and constraints                                                                                                          | Introduce             |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| `split_ledgers`                                   | id, kind, name, group_type, default_currency, creator_id as a record only, dates, archived_at marks deletion, revision                  | 02                    |
| `split_members`                                   | ledger_id + user_id unique, role (grants nothing), status, joined_at, left_at, display alias                                            | 02                    |
| `split_invitations`                               | id, ledger_id, inviter_id, token_digest, expiry, status, accepted_by, optional intended recipient                                       | 03                    |
| `split_friendships`                               | unique ordered pair, requester, status, direct_ledger_id                                                                                | 03                    |
| `split_expenses`                                  | id, ledger_id, creator_id, type, title, category, occurred_on, currency, total_minor, method, original_expense_id, revision, deleted_at | 05                    |
| `split_expense_payers` and `split_expense_shares` | expense_id + member_id unique, amount_minor, optional allocation input on shares                                                        | 05                    |
| `split_operations`                                | actor_id + request_id unique, operation, payload fingerprint, result reference                                                          | First retryable write |
| `split_activity`                                  | id, ledger_id, actor_id, event_type, entity_id, revision, created_at, permitted change summary                                          | First shared write    |
| `split_settlements`                               | id, ledger_id, sender_id, recipient_id, currency, amount_minor, status, method, occurred_on, revision                                   | 07                    |
| `split_comments`                                  | expense_id, author_id, author_alias, body, created_at. Deleting erases the row                                                          | 08                    |
| `split_purchase_links`                            | owner_id, private source identity, expense_id, unique active source per owner                                                           | 09                    |
| `split_items` and `split_item_shares`             | expense_id, item_id, quantity, line total, assigned members and minor units                                                             | 10                    |
| `split_recurring`                                 | ledger_id, template, timezone, start, frequency, next occurrence, end, status, revision                                                 | 11                    |
| `split_preferences`                               | user_id, locale, display currency, reminder preferences                                                                                 | 14                    |

Use generated IDs, server timestamps and foreign keys. Index membership by user and status, expenses by ledger and date plus ID, and activity by ledger and creation time plus ID. Use cursor pagination. Derive balances first. Only introduce cached aggregates after measuring a problem and defining how to rebuild them.

### Authorization and writes

- Enable RLS and explicit grants in the same migration as every table. Deny anonymous access. Derive actor identity from the authenticated session. A ledger ID alone is never authorization.
- Active members read authorized entries for their ledger. Direct entries are visible only to that pair. Every active member has the same group rights, checked on the server. Keep private purchase links visible only to the person who created them and activity append-only. Existing `profiles` policies restrict access to the owner. Expose only agreed display aliases to other members.
- For each mutation, validate the request schema, authorize current membership, lock the affected records in consistent order, check expected revision, validate money, write related rows and one activity event, then commit together. Restrict direct writes that could bypass these checks. Prefer invoker privileges. Review any privileged function’s explicit authorization, grants and fixed search path.
- Generate one request ID per logical submit. Retry with the same ID. The same payload returns the original result. A different payload with the same ID fails. A stale revision returns a conflict for review. Never retry a rejected request as a new expense automatically.
- Return typed failures for invalid input, expired invitation, missing access, duplicate, conflict, offline and unexpected error. Translate to local messages. Do not log note text, tokens, receipts, financial payloads or account secrets.

| Proposed operation  | Inputs besides request ID                                                             | On success refresh                                     |
| ------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `create_ledger`     | kind, name, currency, optional dates                                                  | Memberships, dashboard, new ledger                     |
| `accept_invite`     | Single-use token                                                                      | Memberships, members, activity                         |
| `save_expense`      | Ledger, dates, currency, total, payers, shares, optional source and expected revision | Ledger, balances, dashboard, detail, activity, reports |
| `record_settlement` | Ledger, sender, recipient, amount, currency, method                                   | Payment history, balances, activity, dashboard         |
| `revise_entry`      | Entry ID, expected revision, action and validated changes                             | Same projections as original entry                     |

### Money and reconciliation

- Parse decimal strings into integer minor units using currency precision. Reject unsupported precision, unsafe values and currency mixing. Store dates of purchases as calendar dates and event timestamps in UTC. Use a specified ledger timezone for schedules.
- For each purchase, payer contributions and participant shares must separately equal the positive total. Verify members, uniqueness and nonnegative amounts on both client and server. A payer may have no personal share.
- For equal, weighted or percentage splits, compute exact quotas, round down and distribute residual minor units by largest fractional remainder, breaking ties by stable member ID. Require nonnegative weights with a positive sum. Require percentages to sum to 100% at the agreed precision. For adjustments, allocate the remainder after extras and reject negative final shares.
- Per member, ledger and currency, `net = paid − owed share + settlement sent − settlement received`. Positive means the member should receive money. Reverse purchase effects for refunds. Only active entries and confirmed settlements count. Sum of all member balances must be zero. Never combine different currencies silently.
- Simplification proposes transfers from debtors to creditors using deterministic ordering. Preserve every net balance and original entry. Do not claim an optimal number of transfers. Payments are separate from spending.

| Synthetic fixture                                                 | Expected result                                                |
| ----------------------------------------------------------------- | -------------------------------------------------------------- |
| ₹100 equally among three                                          | ₹33.34, ₹33.33, ₹33.33 in stable tie order                     |
| A pays ₹3,600 for A, B and C equally                              | A +₹2,400, B −₹1,200, C −₹1,200                                |
| B sends A ₹500 after that dinner                                  | A +₹1,900, B −₹700, C −₹1,200. Spending is unchanged.          |
| A pays ₹2,400 and B pays ₹1,200 for the same equal dinner instead | A +₹1,200, B ₹0, C −₹1,200                                     |
| ₹300 refund to the original sole payer before settlement          | Reverse ₹100 per participant. A +₹2,200, B and C −₹1,100 each. |

## Build sequence

### 01 — Navigation and dashboard

**Scope:** Internal UI preview. No migration, new package, simulated production balances or changes to login and vault guards.

- **1.1 Check the shell.** Review screens 01, 07, 13 and 14. Confirm the five-tab order Cards, Bills, Split, Analytics, Profile. Inspect `src/components/ui/tab-bar.tsx` and the existing tabs. Keep the shared tab bar unless a measured layout issue requires a change.
- **1.2 Register the route.** Add the Split label in `src/lib/navigation.messages.ts`, create `src/app/(app)/(tabs)/split.tsx` and register it in the sibling `_layout.tsx` with a Lucide people icon. Verify all tabs switch, including Android Back and reopening after lock.
- **1.3 Compose the view.** Create `src/features/split/dashboard/components/split-dashboard.tsx` and `dashboard/dashboard.messages.ts`. Use `Screen`, `SegmentedControl` and current theme tokens. Default to Groups. Keep Groups, Friends and Activity selection local. Define the segment union alongside its owner until shared.
- **1.4 Empty states.** Groups explains shared expenses, Friends explains direct splits and Activity explains future events. Show Create group and Add friend only when their destinations work, or clearly disable them in the internal preview. Never show a fake ₹0 while data is unavailable.
- **1.5 Verify.** Check small and large phones, text scaling, light, dark, custom accents, bottom inset, tab accessibility, lock, unlock and logout. Confirm Cards, Bills, Analytics and Profile still work. No financial or contacts permissions requested.

**Exit:** The user can open Split after unlocking with zero saved cards and switch all three empty views. Next, replace only Groups with live results.

### 02 — First private group

- **2.1 Resolve shared privacy.** Record approved visibility, encryption, invitation history and account deletion rules. Decide what a server operator may see. Do this before persisting real information.
- **2.2 Persistence.** Add a migration for ledgers, members and the minimal retry contract. Create the group and its first membership atomically. Exercise creator, outsider and anonymous access in a disposable database.
- **2.3 Read path.** Add `groups/services/groups.service.ts`, response schema, query keys and a user-scoped groups hook. Render loading, error with retry, empty and populated lists separately.
- **2.4 Write path.** Build Create group with `FormScreen`, name, type, currency and optional trip dates. Prevent double submit and invalid ranges. Open the new group after a successful response. Preserve input on failure.
- **2.5 Ledger shell.** Show members, empty history, editable group details and safe back navigation. No payment buttons until settlement exists.

**Exit:** Create a group, restart, edit and sign in as another account. The second account sees nothing from the first.

### 03 — Invitations, friends and access

- **3.1** Issue expiring, revocable, single-use invitations. Store only token digests. Handle invalid, expired, already joined, declined and wrong-recipient states.
- **3.2** Share through the system sheet. Show the group, identity and history disclosure before accepting. Revalidate after login or unlock. Test concurrent acceptance and remove reusable tokens from navigation history.
- **3.3** Add friends by invitation. Support one direct ledger per canonical pair. Handle outgoing, incoming, blocked and accepted states. Avoid exposing account existence through search.
- **3.4** Add the member list and membership checks. Decide whether to allow link approval or contact picking later. Keep manual invitations available if contacts are denied. Avoid uploading the address book.

**Exit:** Two test accounts can join the same ledger. A third cannot read it by guessing an ID. A revoked invite cannot restore access.

### 04 — Expense draft

- **4.1** Define the draft with ledger ID, title, amount input, currency, local date, category, payer IDs, participant IDs and optional note. Separate input strings from validated minor units.
- **4.2** Build the form, participant picker and single-payer selection. Default to today, current user and active members. No card is required.
- **4.3** Add multiple payers. Show remaining amount and block continuation on mismatch. Keep form data when navigating between pickers.
- **4.4** Add draft review and discard confirmation. Clear on lock and account switch. Do not simulate a successful save.

**Exit:** A valid draft reaches review. Invalid amounts, missing participants and stale members produce actionable corrections.

### 05 — Allocation and saving

- **5.1** Implement the pure equal allocation helper and exact money parsing. Run the rounding fixtures above and verify reordered participants keep the same remainder recipient.
- **5.2** Add expense, payer, share and activity migrations plus the atomic save operation. Reject malformed allocations and unauthorized ledger IDs even when called directly.
- **5.3** Connect review → save → success → detail. Invalidate scoped queries. Test a timeout after commit, retry and duplicate taps. All paths must leave one expense.
- **5.4** Add exact amounts, percentages, shares and adjustments one at a time. Show remaining amount or percentage before saving. Test zero shares, invalid totals, precision limits and multiple payers.
- **5.5** Save group defaults. Any member can change them from 8.5 onward. Snapshot allocations on save. If membership changes, require review before applying a stale default. Direct IOUs use an explicit lender and borrower.

**Exit:** Client preview and persisted allocation agree for each enabled method. Existing entries stay unchanged when a default changes.

### 06 — Balances

- **6.1** Derive member net totals per ledger and currency. Return only authorized aggregates. Verify zero sum after every mutation.
- **6.2** Populate group balances, direct balances, dashboard receivables and payables. Distinguish empty, settled and unavailable. Count each entry once across group and friend views.
- **6.3** Add optional simplified suggestions. Show before and after amounts and keep the underlying history intact. Test cycles, equal balances, disconnected groups and partially settled debts.

- **6.4 Friend balance breakdown.** Follow the [friend view described by Splitwise Support](https://feedback.splitwise.com/forums/162446-general/suggestions/3059060-include-group-balances-when-viewing-a-friendship). From Friends, tap a name to open the individual ledger (screen 17). Show the combined balance with that friend at the top, separately for each currency. Include both direct and shared group transactions in the history, labelled by source.
  - **View balances** lists non-group expenses separately, followed by each shared group by name. Show what you owe that friend or what they owe you within each group, using the same debt calculation as the group screen. Exclude balances with other members and groups the viewer cannot access.
  - Keep the breakdown available even when balances cancel out. Mark groups with no outstanding debt as settled. Opening a group row takes the user to that group’s ledger.

**Exit:** Both participants see equal and opposite amounts for a direct split. The dashboard agrees with ledger totals. Test a friend who owes you ₹500 in Goa Trip while you owe them ₹300 in Home and ₹200 directly. The combined balance is zero, all three amounts remain visible in details and no debt is automatically settled or counted twice. Also test a friend with no shared groups and balances in different currencies.

### 07 — Settlement

- **7.1** Add settlement storage and authorization. Define pending, confirmed, rejected and reversed states as needed by the confirmation policy. Validate direction, remaining debt and currency against current balances in one transaction.
- **7.2** Build amount, participant and method review. Support partial and full cash or externally completed payments. Reject self-payment, duplicate records and overpayment unless the product explicitly supports advances.
- **7.3** Show confirmation, history and details. Verify duplicate retries and concurrent payment attempts. Reconcile a full two-user scenario back to zero without changing expense totals.
- **7.4** Offer a user-reviewed reminder via a share sheet. Never send messages automatically from a preview.

**Exit:** One payment changes only the appropriate balances. Reversing its record never claims to reverse a bank transfer.

### 08 — History and group lifecycle

- **8.1** Implement revision-checked editing. Show stale and latest versions for conflicts. Record actor, changed fields and time. Never silently overwrite another edit.
- **8.2** Link refunds to the original expense. Support partial refunds, cap cumulative refunds and define who received the funds. Handle already settled expenses explicitly.
- **8.3** Soft-delete and restore with authorization, revision checks and balance recalculation. Block invalid restoration when participants or related entries have changed.
- **8.4 Comments.** Members of the ledger can comment on an expense. People delete only their own comment. Validate length on the server, page older comments and show new ones in Activity. Deleting a comment erases its text. Deleted expenses keep their comments readable but accept no new ones.
- **8.5 Equal rights.** Replace every creator check with an active membership check. This covers editing a group, inviting, accepting an invitation after its sender leaves, the default split and simplified payments. A group whose creator deleted their account becomes usable again. Remove owner labels from the app.
- **8.6 Leave or remove a member.** Any member can remove another member or leave. Refuse while that person is not settled, following the rule above, and link to the balances. Keep their past entries and name. Clear their cached group data. Leaving also revokes their pending invitations for that group. They can be invited again. The last member can only delete the group. Lock the expenses and payments of people who left, following the rule above.
- **8.7 Delete or restore a group.** Any member can do both. Show outstanding balances before confirming. A deleted group leaves every overview and total but keeps its history, and members can restore it from Past groups. No hide or archive.

**Exit:** Participants can reconstruct how a balance changed. Removed users cannot read new entries or cached ledger data. A member who did not create the group can do everything the creator can.

### 09 — Card purchase integration

- **9.1** Launch from an existing statement transaction or the Split import picker. Use the Statements feature’s existing access checks. Provide manual fallback.
- **9.2** Show an explicit sharing preview. Copy only reviewed description, amount, currency, date and category into the draft. Never share the PDF, account identifiers, card numbers, CVV, password, private notes or vault key.
- **9.3** Save a source link atomically that only the person who shared the purchase can read. Define stable deduplication across reimports and statement replacement. A duplicate opens the existing entry. Deleting a statement must not erase a group debt.
- **9.4** Preserve full card spend in statement analytics. Provide personal share as a separate view. Exclude card repayments and transfers from suggested purchases.

**Exit:** A ₹3,600 card purchase split equally by three remains ₹3,600 in card spend and ₹1,200 in personal shared spend. Another participant cannot open the original statement.

### 10 — Receipts

- **10.1** Review on-device capture and text recognition options, native support, retention and permissions. Keep manual item entry. Do not send receipts to an external processing service.
- **10.2** Review merchant, quantities, prices and totals before assigning items. Flag missing lines and require correction of mismatches.
- **10.3** Assign quantities, shared items, fees, tax, discounts and tip. Allocate residual minor units deterministically. Reconcile assigned items with the receipt and expense total.
- **10.4** Keep photos private by default. Decide whether to support explicit attachment sharing. If approved, restrict storage access and clean temporary files after cancel, error, timeout and lock.

**Exit:** A permission denial or unreadable receipt still allows a manual split. Unallocated items cannot be saved as a complete bill.

### 11 — Recurring bills

- **11.1** Model templates, recurrence, next due date, end date, timezone, pause and skip. Define end-of-month behavior and test leap years.
- **11.2** Choose one authoritative scheduler. Deduplicate by template and occurrence. Recheck membership before generation. Any member can edit, pause or stop a schedule. Editing future occurrences must not rewrite history.
- **11.3** Add a separate Shared bills section to Bills with independent reminder IDs. Preserve existing card reminders. Respect permission denial.

**Exit:** Two devices reopening after a missed interval cannot create the same occurrence twice. Future entries do not affect today’s balance.

### 12 — Multiple currencies

- **12.1** Add a currency picker, minor-unit metadata and locale-aware formatting. Test zero-, two- and three-decimal currencies.
- **12.2** Preview original and target amounts, rate, source, date and rounding. Support manual rates when offline. Do not invent a live rate.
- **12.3** Start with display-only conversion. Treat rewriting a shared ledger as a separate approval, with a membership check, explicit confirmation, original values and a reversible audit trail.

**Exit:** Mixed currencies never appear as one unlabeled total. Missing or stale rates remain visible.

### 13 — Search, reporting and export

- **13.1** Add scoped search with date, category, group, payer and amount filters. Decide local versus server search from the encryption model. Cancel stale requests and provide clear-filter and no-result states.
- **13.2** Reuse monthly trends and category presentation where appropriate. Separate group total, paid amount, personal share and outstanding balance. Handle zero and negative category totals.
- **13.3** Preview the export scope and sensitive fields. Escape CSV formulas and delimiters, exclude private source references and clean temporary files. Add printable summaries separately.
- **13.4** Profile large ledgers on device. Use stable IDs and virtualized lists with cursor pagination. Check search, filters and refresh without loading all history at once.

**Exit:** The same filters yield reconcilable ledger, report and export totals, including refunds.

### 14 — Preferences and notifications

- **14.1** Add Split preferences to Profile. Keep app appearance and vault settings shared. Scope preferences to the signed-in account.
- **14.2** Define event preferences, mute, block and quiet notification content. There are no group permissions to set. Never include private amounts or member names on the lock screen by default.
- **14.3** Add language selection only with translated messages, locale-aware currency and date tests. Gate remote push or email on explicit consent and available infrastructure.

**Exit:** Opt-outs survive restart. A signed-out or removed member receives no new private content.

### 15 — Durable offline changes

- **15.1** Until this chunk, show connectivity failures and retry without claiming a save. Decide encrypted storage, retention and revoked-member behavior before caching shared data on disk.
- **15.2** Queue validated operations per account with stable request IDs, base revisions and dependencies. Show pending, syncing, failed and conflict states. Suspend work on lock or sign-out.
- **15.3** Replay in dependency order after reauthorization. Back off transient failures, quarantine conflicts and remove rejected private data according to policy. Never replay another account’s queue.
- **15.4** Exercise airplane mode, restart, simultaneous edits, revoked access, retry after commit and account switching on two devices.

**Exit:** Reconnection produces one confirmed effect per accepted operation. Pending amounts remain distinguishable from confirmed balances.

### 16 — Optional integrations

- **16.1** CSV import with column mapping, amount direction, limits, duplicate checks and review before save.
- **16.2** Assess bank connection availability, consent, revocation and data minimization per region. Keep statement import independent.
- **16.3** Assess external payment handoff separately. Verify recipient and amount before opening a supported provider. Cancellation or returning to the app cannot confirm payment.

**Exit:** Unavailable providers leave the manual paths usable. No live payment or bank integration is approved by this plan.

### 17 — Optional membership

- **17.1** Decide whether any subscription is wanted. The current rule is access to all implemented tools without ads, quotas or paywalls.
- **17.2** Only if approved, design entitlement verification, individual and Duo access, Trip Pass expiry, restore purchases and cancellation. Keep account data isolated. Treat early access as a separate preference.

**Exit:** If deferred, hide purchase controls entirely. The prototype does not establish prices, billing or entitlements.

### 18 — Release review

- **18.1** Select completed chunks. Remove dead actions, review accessibility, privacy, failure states and regressions across existing tabs.
- **18.2** Test migrations on a disposable database with at least two members, an outsider and an anonymous session. Verify rollback or forward repair. Apply compatible backend additions before clients depend on them.
- **18.3** Check each target APK’s native modules, runtime and channel. A new native dependency needs a compatible EAS build. Prepare a recovery plan for partially upgraded clients.
- **18.4** Record the verified build, test evidence, migration status and known limitations. Do not publish an OTA, start a build or change the live database without an explicit request.

## Verification

For each code chunk, run the current repo checks from the project root. Add tests beside the matching feature path under `__tests__/`. Prefer behavioral assertions and synthetic fixtures. No extra tests for static wrappers.

```powershell
npx expo lint
npx tsc --noEmit
npm test -- --runInBand
git diff --check
```

Check formatting on touched files, including untracked files. Validate SQL and server functions with their own tooling. Device checks cover keyboard, safe areas, dark and light themes, large fonts, Android Back, permission denial, background lock and session changes. Never use real statements or secrets in evidence.

| Regression area | Required proof when affected                                                                                           |
| --------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Privacy         | An outsider cannot read, insert or edit by passing another ledger or member ID. Removed membership invalidates access. |
| Money           | Exact totals and zero-sum balances hold across edits, refunds, deletion, restoration and settlement.                   |
| Reliability     | Double submit, timeout after commit and simultaneous requests leave no duplicates or partial writes.                   |
| Existing wallet | Card CRUD, vault lock, bills, analytics and app updates still work without Split data.                                 |
| UI              | Empty, loading, partial, failed, retry and success states are distinct. Off-screen rows remain reachable.              |

## Screen map

Browse the 108 numbered screens in [dark](../design/split/dark/) or [light](../design/split/light/) mode. Follow the 50 journeys in the [dark flow guide](../design/split/reference/Flow.pdf) or [light flow guide](../design/split/reference/Flow-light.pdf). The interactive originals remain in `Card-Wallet-Split-Review` beside the repository. Screen numbers follow the prototype. Use the chunk list for implementation order. Screens 013 and 017 were updated for the compact friend rows, and 017a shows the block confirmation. Their earlier versions are in the reference folder. Reuse controls and parameterized routes across equivalent states. Screen 106 is not built because every member has the same rights. In 107, leave out Hide group. Use 012 and 108 for deleted groups instead of hidden ones. A journey may span several chunks.

| Flow | Journey                 | Screen sequence or alternatives                                          | Chunks     |
| ---- | ----------------------- | ------------------------------------------------------------------------ | ---------- |
| 01   | Create a trip           | 07 First visit → 08 Create group → 09 Invite members                     | 01, 02, 03 |
| 02   | Join the trip           | 10 Share invitation → 11 Accept invitation → 02 Group ledger             | 03         |
| 03   | Add your first expense  | 02 Group ledger → 03 Add an expense → 31 Equal split                     | 04, 05     |
| 04   | Save and verify         | 36 Final review → 37 Saved expense → 38 Expense details                  | 05         |
| 05   | Collect a balance       | 20 Who owes whom → 57 Neha → You → 60 Settlement receipt                 | 06, 07     |
| 06   | Choose a group type     | 103 Home setup or 104 Couple setup or 105 Other setup                    | 02         |
| 07   | Split outside a group   | 13 Friends → 15 Add friend → 66 Personal debt                            | 03, 05     |
| 08   | Invite from contacts    | 16 Contact picker → 09 Invite members → 10 Share invitation              | 03         |
| 09   | Choose who shares       | 01 Split overview → 03 Add an expense → 25 Choose participants           | 04         |
| 10   | Choose who paid         | 03 Add an expense → 26 One or many payers → 27 Multiple payments         | 04         |
| 11   | Select a split method   | 31 Equal split or 32 Exact amounts or 33 Percentages                     | 05         |
| 12   | More split methods      | 34 Weighted shares or 35 Adjustments or 22 Saved split rules             | 05         |
| 13   | Set the details         | 28 Expense options → 29 Categories or 30 Expense date                    | 04         |
| 14   | Record a refund         | 28 Expense options → 100 Expense types → 101 Refund split                | 08         |
| 15   | Capture and read        | 03 Add an expense → 43 Receipt capture → 44 Read and correct             | 10         |
| 16   | Correct a mismatch      | 94 Scan mismatch → 45 Correct a receipt → 44 Read and correct            | 10         |
| 17   | Assign food and charges | 46 Itemized split → 47 Assign portions or 48 Tax, tip and discount       | 10         |
| 18   | Use a saved transaction | 04 Cards shortcut → 51 Wallet transaction → 03 Add an expense            | 09         |
| 19   | Select a purchase       | 49 Import sources → 50 Select a purchase → 51 Wallet transaction         | 09         |
| 20   | Choose an import source | 52 Existing PDF import or 53 Connected accounts or 54 CSV mapping        | 09, 16     |
| 21   | Handle a duplicate      | 50 Select a purchase → 93 Duplicate warning → 98 Hotel detail            | 09         |
| 22   | Edit an expense         | 38 Expense details → 39 Edit or delete → 36 Final review                 | 08         |
| 23   | Discuss a purchase      | 14 Recent activity → 38 Expense details → 40 Discussion                  | 08         |
| 24   | Check a change          | 14 Recent activity → 41 Revision history → 97 Taxi detail                | 08         |
| 25   | Delete or restore       | 39 Edit or delete → 42 Delete confirmation → 99 Restore entry            | 08         |
| 26   | Simplify debts          | 20 Who owes whom → 21 Simplify debts → 20 Who owes whom                  | 06         |
| 27   | Pay a housemate         | 01 Split overview → 24 Household ledger → 56 You → Arjun                 | 07         |
| 28   | Use a payment app       | 61 Payment integrations → 62 External handoff → 60 Settlement receipt    | 16         |
| 29   | Record money received   | 57 Neha → You or 58 Kabir → You or 59 Sara → You                         | 07         |
| 30   | Settle a direct loan    | 18 Direct IOU → 59 Sara → You → 60 Settlement receipt                    | 07         |
| 31   | Send a reminder         | 13 Friends → 17 Individual ledger → 65 Friendly reminder                 | 07         |
| 32   | Inspect past payments   | 55 Payment overview → 63 Payment history → 64 Payment details            | 07         |
| 33   | Manage people           | 19 Group settings → 09 Invite members → 23 Member details                | 03         |
| 34   | Review permissions      | Not built. Every member has the same rights                              | —          |
| 35   | Choose defaults         | 19 Group settings → 22 Saved split rules → 19 Group settings             | 05         |
| 36   | Leave, delete, restore  | 107 Leave group → 12 Past groups → 108 Restore group                     | 08         |
| 37   | Schedule a shared bill  | 05 Bills shortcut → 76 Recurring list → 77 Schedule editor               | 11         |
| 38   | Adjust the schedule     | 78 Repeat options → 77 Schedule editor → 76 Recurring list               | 11         |
| 39   | Convert a balance       | 73 Currency picker → 74 Currency conversion → 75 Conversion review       | 12         |
| 40   | Explore your share      | 06 Analytics shortcut → 67 Spending trends → 68 Category breakdown       | 13         |
| 41   | Export a report         | 70 Date filter → 69 Group totals → 71 Export records                     | 13         |
| 42   | Find a past expense     | 72 Expense search → 96 Search filters → 38 Expense details               | 13         |
| 43   | Recover an empty search | 95 Search empty state → 72 Expense search → 96 Search filters            | 13         |
| 44   | Choose preferences      | 79 Profile integration → 80 Split settings → 81 Notification preferences | 14         |
| 45   | Personal settings       | 82 Privacy controls or 102 Friend settings or 83 Language                | 14         |
| 46   | Recover offline edits   | 91 Sync queue → 92 Sync conflict → 41 Revision history                   | 15         |
| 47   | Choose a plan           | 79 Profile integration → 85 Plan comparison → 86 Individual access       | 17         |
| 48   | Share a Duo plan        | 87 Duo access → 88 Partner invitation → 90 Manage plan                   | 17         |
| 49   | Activate a Trip Pass    | 85 Plan comparison → 89 Trip Pass → 90 Manage plan                       | 17         |
| 50   | Try early features      | 80 Split settings → 84 Early access → 80 Split settings                  | 17         |
