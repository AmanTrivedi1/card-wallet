# Split implementation tracker

[Implementation plan](./split-impleentation.md) · [Build sequence](./split-impleentation.md#build-sequence) · [Verification requirements](./split-impleentation.md#verification)

**Phase 6 is implemented locally.** Database rollout and device checks are pending.

**Next step** — After [expenses](../../supabase/migrations/20261225080000_split_expenses.sql) and [Realtime](../../supabase/migrations/20261226080000_split_realtime.sql), apply [balances](../../supabase/migrations/20261227080000_split_balances.sql) once. Phase 7 covers recording repayments.

## Phase 6 — Balances

- [x] **6.1** Derive member and pair balances from saved expenses. Check paid and owed totals per expense and reconcile each member against the suggested payments.
- [x] **6.2** Show net, receivable and payable amounts per currency, with separate empty, settled and unavailable states. Expense entry still supports INR only.
- [x] **6.3** Preview original and simplified payments. Owners can enable or restore suggestions for everyone. Activity records the change without editing expenses.
- [x] **6.4** Tap a friend’s name for the combined balance, direct and shared group details, links to groups and paginated expense history.
- [x] Disposable PostgreSQL with simulated Auth and Realtime checked a shared expense, friend history, owner-only changes and denied access for outsiders, spoofed identities and anonymous callers.
- [ ] On two devices verify opposite amounts. Have a friend owe you ₹500 in Goa, owe them ₹300 in Home and ₹200 directly. Check that Show details retains all three even at zero net.
- [ ] With three members, compare a chain of debts before and after simplification. Verify the same net per member, unchanged expenses and restoration on both devices.

## Live refresh

- [x] Refresh Split on private change notifications and reconnect. Cancel pending refreshes and leave the channel on lock or sign-out.
- [x] Local PostgreSQL with simulated Auth and Realtime verified invitation delivery, active member updates, private blocks and denial for unrelated and anonymous users.
- [ ] On two signed-in devices, keep Split open. Send and accept an invite, rename a group and save a shared expense. Verify both screens update without reopening. Disconnect one phone, make another change and verify it catches up on reconnect.

## Phase 5 — Allocation and saving

- [x] **5.1** Allocate whole paise by largest remainder. Stable member IDs break ties even if the picker order changes.
- [x] **5.2** Check access, revision, active members, payer totals and allocation on the server. Save the expense, contributions, shares and one activity event together. Only active ledger members can read them. As agreed for Split, these shared records are server-readable and separate from the private vault.
- [x] **5.3** Review → Save → confirmation → expense details. Reopen saved entries through Activity, group history or Friends → Expenses. A retry after a lost response uses the original request ID and payload while the review is open. If the app closes, check history before starting a new draft.
- [x] **5.4** Equal, exact INR, percentages to two decimals, whole shares and extra costs with the remainder divided equally. The picker shows each allocation and flags shortages or excesses.
- [x] **5.5** Group owners can save equal, percentage or weighted defaults for all members. Changed membership requires review. Existing expenses retain their original allocations. Friends can record direct IOUs with a named lender and borrower.

### Phase 5 verification

- [x] All 572 Jest tests passed across 76 suites, including double taps and a lost save response. Expo lint, TypeScript, formatting, diff checks and the Android JavaScript export passed.
- Reviewed designs 03, 22, 31–38 and 66. Balances across expenses and settlements are later phases.
- [x] [Database tests](../../supabase/tests/split_expenses.sql) passed on disposable PostgreSQL 18 with simulated Supabase authentication. Verified all five methods, IOUs, roles, rejected allocations, stale revisions, duplicate requests and deletion. Two concurrent saves using the same request produced one expense and one event.
- [ ] Device and live Supabase checks. Save ₹100 equally for three people and check ₹33.34 + ₹33.33 + ₹33.33. Compare review and details on both accounts. Repeat with multiple payers and other methods. Verify invalid totals block submission, double taps create one entry and a retry after lost connectivity reopens the same expense.
- [ ] Set an owner default, add a member, and check the warning on a new draft. Confirm existing allocations stay unchanged. Record an IOU in each direction, then check Friends → Expenses and Activity. Check both themes, small screens, Back, vault lock and account switching.

## Phase 4 — Expense draft

- [x] **4.1** Keep the ledger ID, title, INR amount, local date, category, optional note, participants and payers in memory. Convert decimal input to whole paise for validation and review.
- [x] **4.2** Open Split → + to choose a group or friend, or use Add expense directly. Default to today, active members and the signed-in payer. A card is optional.
- [x] **4.3** Select one payer or enter multiple contributions. Show the remaining amount or excess and require the total to match. Keep the draft when returning from pickers.
- [x] **4.4** Refresh membership before review, allow editing, and confirm discarding a changed draft. The protected route and account key clear local form state on lock or account change. No expense is saved, shared or added to activity.

### Phase 4 verification

- The user reported completing Phase 4 testing before Phase 5 began. The following walkthrough remains available for regression checks.
- [x] All 553 Jest tests passed across 74 suites. Expo lint, TypeScript and the Android JavaScript export passed. Coverage includes exact paise, mismatched totals, invalid dates, stale participants and loss of membership access.
- Design references 02, 03, 25–30 and 36. Reuse the native calendar for the local date. Receipt capture, statement imports, allocation, balances and saving stay in later phases.
- [ ] Device checks in light and dark mode. Enter ₹3,600, select participants, change the category and date, and add a note. Check ₹2,400 + ₹1,199.99 leaves ₹0.01. Increase the second payment to ₹1,200 and review. Edit, change the total, and verify the old payments cannot pass review.
- [ ] Check single-payer review with a friend, keyboard scrolling, Android Back from pickers, discard confirmation, retry after a connection failure, lock and account switching.

## Phase 3 — Invitations, friends and access

Database prerequisites are the [invitation migration](../../supabase/migrations/20261223080000_split_invitations.sql) followed by the [duplicate invitation fix](../../supabase/migrations/20261224080000_deduplicate_split_invitations.sql).

- [x] **3.1** Group owners and prospective friends can issue single-use invitations bound to a verified email. They expire after seven days and the sender can revoke them under Sent. Only the recipient address digest and token digest are stored alongside the sender's private label. The form never searches accounts.
- [ ] **3.2** Implemented the system share sheet, received invitations, pasted links and an in-memory link handoff through login and unlock. The recipient sees the inviter, their own profile name and history disclosure before acceptance. Device checks are still pending.
- [x] **3.3** Friends supports pending requests, acceptance, decline, blocking and unblocking. Each accepted pair has one direct ledger. Blocking stops invitations while preserving shared history.
- [x] **3.4** Active members see the member list and earlier group activity. Only owners edit and invite. Invitation, revocation, decline and join events are recorded. Declines omit the recipient identity. Contact picking and a separate approval queue are deferred.

### Privacy and retention

Only the verified recipient may use either the inbox or the link. The system share sheet sends the link through an app the sender chooses. No automatic email is sent. A group member can see participants' display names and group events. No personal vault data is shared. With account deletion, private groups are deleted and remaining members retain shared history with the deleted actor anonymized. If the owner is deleted, owner actions are unavailable until a future ownership policy is implemented.

### Verification log

- Reviewed designs 09–11, 13, 15, 23 and 102. All 537 Jest tests passed across 72 suites. Lint and TypeScript passed. The Android JavaScript export passed before the duplicate invitation fix.
- Each sender can have one pending friend invitation and one pending invitation per group for the same email. The migration keeps the newest active link and revokes older duplicates. On device, repeat each send from a fresh form. Expect an email field warning, no share sheet and no extra inbox entry. Revoke and resend to verify a new link works.
- [SQL tests](../../supabase/tests/split_invitations.sql) passed on disposable PostgreSQL 18 with simulated Supabase auth and three synthetic accounts. Covered owner permissions, member reads, anonymous and outsider denial, expiry, revocation, decline, blocking, unverified addresses, retries, reversed friend requests and owner deletion.
- Two concurrent PostgreSQL sessions accepted the same invitation. Exactly one new member and one join event were recorded.
- Pending device checks. With account A, open a group → Invite people. Enter B's name and verified email. Open the shared link while signed out as B, sign in, unlock, review and accept. Check both accounts see the same group, roles and activity. Confirm C cannot use the link. Repeat with a revoked invite. Try Friends → Add friend, decline, accept a fresh invite, block and unblock. Check the paste fallback and the signed-in link flow.
- No live database change or OTA publication.

## Phase 2 — First private group

- [x] **2.1** Reviewed designs 01, 02, 08 and 103–105. Adopted the shared ledger model described below.
- [x] **2.2** Added ledgers, owner membership and an activity log. The same database transaction records each successful creation or edit once. A request ID and fingerprint on the event prevent duplicate retries.
- [x] **2.3** Added account-scoped queries with loading, retry, empty and populated states. The Activity tab shows the latest 30 group events. Each group has its own paged history.
- [x] **2.4** Added create and edit forms for Trip, Home, Couple and Other. Currency is INR. Trip dates are optional. Start and end use native calendars with range limits and a Clear dates action. Only target builds that include the native date picker.
- [x] **2.5** Added the group ledger with owner, details, empty expenses and event history. Invitations, payments and expenses remain outside this phase.

### Privacy and retention

Group details and activity are server-readable in Supabase. Database administrators can access them. The app only permits the authenticated active owner to read or edit a group. Personal vault keys, cards and statements stay separate. There are no invitations or history sharing in Phase 2. Deleting an account removes its private groups and events.

Before enabling invitations, replace private-owner deletion with retention rules for remaining members. Disclose history visibility before acceptance. Record every future group change with its actor and server time. Replace owner-only activity labels with member identities when multiple actors are possible.

### Verification log

- 523 tests passed across 70 suites including calendar date handling. Lint, TypeScript, formatting and Git whitespace checks passed.
- The user reported successful end-to-end testing after installing the calendar development build.
- A temporary form test with a mocked service verified double-submit protection, retained input and original revision, reuse of the request ID after failure, and one back navigation on success.
- Phase 2 database checks passed on disposable PostgreSQL 18 with simulated Supabase auth roles and synthetic users. Covered creation, owner membership, retry, invalid dates, conflicts, activity protection, access denial and deletion.
- No live migration, APK build or OTA update.

## Phase 1 — Navigation and dashboard

- [x] **1.1** Reviewed screens 01, 07, 13 and 14. Kept the existing fixed tab bar.
- [ ] **1.2** Registered Cards → Bills → Split → Analytics → Profile behind the existing vault guard. Verify switching all five tabs, Android Back and reopening after lock.
- [x] **1.3** Added local Groups, Friends and Activity selection. Groups opens first and requires no card data.
- [x] **1.4** Added three empty views. Upcoming actions appear under “Coming soon” with no fake balances or inactive buttons.
- [ ] **1.5** Verify small and large phones, text scaling, light and dark modes, custom accents, bottom inset, tab accessibility, lock, unlock and logout. Check the other tabs and confirm no financial or contacts permissions are requested.

### Verification log

| Check                     | Result                                                                                         |
| ------------------------- | ---------------------------------------------------------------------------------------------- |
| Automated tests           | 505 tests passed across 67 suites.                                                             |
| Static checks             | Lint, TypeScript, formatting and Git whitespace checks passed.                                 |
| Temporary render checks   | Groups opened first. All three segments switched in light and dark modes with a custom accent. |
| Migration and permissions | No migration or new permissions required.                                                      |
| Deployment                | No APK build or OTA publication for this phase.                                                |

## Phase status

| Chunk | Deliverable                                             | State       |
| ----- | ------------------------------------------------------- | ----------- |
| 01    | Navigation and real empty states                        | In progress |
| 02    | Create, list and reopen a private group                 | Done        |
| 03    | Members, invitations and direct friendships             | In progress |
| 04    | Draft an expense and review participants                | Done        |
| 05    | Allocate and save an equal split, then advanced methods | In progress |
| 06    | Balances, group totals and optional simplification      | Planned     |
| 07    | Record and verify settlements                           | Planned     |
| 08    | Edit, refund, restore, discuss and archive              | Planned     |
| 09    | Share a purchase from a private statement               | Planned     |
| 10    | Receipt capture and itemization                         | Planned     |
| 11    | Recurring expenses and reminders                        | Planned     |
| 12    | Foreign currency display and conversion                 | Planned     |
| 13    | Search, reports, charts and exports                     | Planned     |
| 14    | Preferences, permissions and notifications              | Planned     |
| 15    | Durable offline writes and conflict review              | Planned     |
| 16    | Direct bank connections, external payment apps and CSV  | Optional    |
| 17    | Membership and early access                             | Deferred    |
| 18    | Cross-feature release review                            | Planned     |

## Maintaining this tracker

Use the step numbers from the plan. Add a checklist when starting each phase. Record what changed, test results, migration status, remaining device checks and the next action. Mark a step complete only after verifying its outcome. If blocked, record why and how to resume.

Update the plan only when scope, design or sequencing changes. Keep affected architecture diagrams current. Leave commits and deployments to the user.
