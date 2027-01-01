# Split implementation tracker

[Implementation plan](./split-impleentation.md) · [Splitwise rules](./split-impleentation.md#splitwise-rules) · [Build sequence](./split-impleentation.md#build-sequence) · [Verification requirements](./split-impleentation.md#verification)

**Phase 13 is implemented and its migration is live.** The app flows passed on an emulator with one account. Phases 11 and 12 are live too. The two-account checks of Phases 8, 9, 11 and 12 are pending.

**Product rule** — Split follows Splitwise. Check the [Splitwise rules](./split-impleentation.md#splitwise-rules) before starting any phase.

**Next step** — Check the permission prompt of 14.3 on a phone that has never allowed notifications. The open checks below remain. The open checks of Phases 8, 9, 11, 12 and 13 remain.

## Phase 14 — Push notifications

- [ ] **14.1** The app saves the phone for the signed-in account after unlock, and forgets it at sign-out. No permission prompt is added yet: the Notifications screen in 14.3 asks. Tested on a throwaway database with two accounts, sign-out, a shared phone, bad tokens and no login. Firebase is set up, Expo has its key and `20270106080000_push_devices.sql` is live. The 1.1.0 build received a real push on the emulator. Pending: check that the row goes away at sign-out.
- [x] **14.2** A trigger sends a push for expenses, edits, deletions, refunds, comments and payments, and a tap opens the entry. Tested on a throwaway database with five accounts, a second phone, a repeated request, blocks, someone who left, sign-out, a failing sender and phones that are gone. A tap was tested on the emulator. `20270112080000_split_push.sql` is live, and a second account’s phone received pushes with the app closed.
- [ ] **14.3** Profile → Notifications opens a sheet with switches for expenses, comments and payments, or a button that asks for permission. Group settings has Mute notifications, only for that person. Tested on a throwaway database for each switch, mute, other accounts and no login, and on the emulator against the live database. Pending: the permission prompt on a phone that has never allowed notifications.

## Phase 13 — Search and charts

- [x] **13.1** Search expenses by description from Split or from a group. Filter by month, category, group, payer, currency and minimum amount. The server searches and sends 30 at a time, newest first. A new search cancels the last one. An empty result offers to clear the filters. The owner chose search and filter icons beside the title over the boxes in designs 072, 025 and 073. Active filters show under the title. The filters open in a sheet over the list instead of the full screen in design 073.
- [x] **13.2** Shared spending in Analytics shows your share by month and by category, and the totals of all groups or one: total expenses, what you paid, your share and what is still owed today. Each currency has its own charts. Refunds lower the month they were recorded in. Payments between people are not spending. IOUs count as expenses, as in Splitwise, where a loan is an ordinary expense.
- [x] Tapping a category, or View these expenses, opens the search with the same filters.
- [x] **13.3** Lists are virtualized and load the next page near the end. The charts read totals added up in the database, not every expense.
- [x] Reviewed designs 06, 67–70, 72, 95 and 96. No export.
- [x] No new tables. The migration ran on a disposable in-memory PostgreSQL. Verified refunds, a month with only refunds, payments, currencies, deleted entries and groups, leaving and denied access. 5,000 expenses took under 0.1 seconds.
- [x] Emulator checks of the search with one account on the live database. Verified text, wildcard characters, payer, group, minimum amount, an empty result, clearing, Back, and opening it from Split and from a group.
- [x] Emulator checks of the charts with one account on the live database. Verified the month and currency filters, trends, categories and totals. Months and categories add up to the same share, paid minus share equals the balance, a refund lowers the euro share, and a category opens the matching expenses.
- [ ] On a device, scroll a group with more than 30 expenses.

## Phase 12 — Currencies

- [x] **12.1** Tap the symbol beside the amount to choose one of 25 currencies, with search. A new expense starts with the last currency used in that group or friendship. Amounts follow the decimals of their currency. Changing it on a saved expense keeps the number, and the edit history shows both, such as ₹500 → $500.
- [x] **12.2** Balances, group and friend lists, Bills and Activity show each currency on its own. With several currencies, the balance card shows one main amount and the others in a line below it. Group and friend rows show the main amount with a note such as “+3 more, you owe in 1”, and View balances has the full list. Rupees come first when that balance is open. Settled currencies are left out while another is open. Shared spend in Analytics counts rupee shares only, because card purchases are in rupees.
- [x] **12.3** A payment uses the currency of the balance it settles. Refunds and repeating bills keep the currency of their expense. An expense with a refund can’t change currency.
- [x] Reviewed design 073. Designs 074 and 075 are not built, because nothing is converted.
- [x] No new tables. The migration ran on a disposable in-memory PostgreSQL. Verified separate balances, payments, overpayments, refunds, repeats, simplified payments, leaving, unsupported currencies and denied access.
- [x] Emulator checks with one account on the live database. Verified adding in dollars, yen and dinars, changing a currency and its history, a partial euro payment, a refund, the refund lock, a weekly yen bill, an IOU, and that card purchases and Analytics still work in rupees.
- [x] On the emulator, checked the balance card with four currencies on the dashboard and for a friend.
- [ ] On two accounts, check both see the same balance in each currency.

## Phase 11 — Recurring bills

- [x] **11.1** Choose Repeat when adding or editing an expense or IOU: every week, 2 weeks, month or year. Expense details show how often it repeats and the next date. A purchase started from a card statement can repeat only after it is saved, from Edit.
- [x] **11.2** An hourly database job copies the latest expense on its date and shows it in Activity as “Repeating expense added”. Upcoming bills never change today’s balance. An expense dated in the past starts from its next date after today.
- [x] Editing the latest expense changes the later ones. Earlier ones stay as they were, and their repeat cannot be changed. Setting it to not repeat, or deleting the latest expense, stops it.
- [x] The repeat stops when someone on the bill leaves or deletes their account. A deleted group adds nothing, and restoring it does not add the missed bills.
- [x] **11.3** The Bills tab lists shared bills with the next date and amount. People on a bill get a notification at 10:00 the day before, without its name or amount. Card reminders are kept apart.
- [x] Reviewed designs 05, 76, 77 and 78. Daily, custom intervals, pause, skip and end date are left out to match Splitwise.
- [x] The migration ran on a disposable in-memory PostgreSQL with a stand-in for the scheduler. Verified short months, leap years, retries, repeated and late runs, edits, stopping, deletion, leaving, account deletion and denied access.
- [x] Emulator checks with one account on the live database. Verified adding a monthly bill, its next date, changing it to weekly, stopping it, turning it on again, deleting, restoring, the Bills list and reminders set for 10:00 the day before.
- [x] On the live database, the job’s function was run by hand for a future date. It added one bill, moved the next date a month and updated the balance.
- [ ] On the live database, check the hourly job adds a bill on its date without help.
- [ ] On two accounts, check both see the new bill and get the reminder.

## Phase 9 — Card purchases

- [x] **9.1** Open a purchase from a saved statement, or choose From a card purchase when adding an expense. Pick a card, then a purchase. Entering an expense by hand stays available. The owner chose a card icon beside the "split with" title, and an info icon for the wallet explanation, over the boxes in the designs.
- [x] **9.2** A preview lists the description, amount, date and category that will be shared. The description is a short merchant name, because the bank’s full text can hold payment references. All four can be edited before saving.
- [x] **9.3** The expense and a private link to the purchase are saved together. The link is a keyed hash made on the device from what the bank printed, so importing or replacing a statement keeps it. Only its owner can read it. A purchase that is already shared opens its expense. Deleting a statement keeps the expense.
- [x] **9.4** Analytics has Card spend, which keeps the full amount, and Shared spend, which shows only your share after refunds. Only purchases are offered. Repayments, transfers, fees and refunds are left out.
- [x] Reviewed designs 04, 06, 49–51 and 93. Bank connections and CSV are out of scope. Recent purchases on the Cards screen are not built.
- [x] The migration ran on a disposable in-memory PostgreSQL. Verified retries, duplicates, refunds, deleting and restoring, deleted groups, leaving a group, account deletion and denied access for members, outsiders and anonymous users.
- Deleting the expense or its group frees the purchase to be split again. Restoring the old expense afterwards leaves both, and the purchase stays linked to the newer one.
- [x] Emulator checks with one account on the live database. Verified both ways to start, the filled-in details, saving, the shared label, a refused second save, deleting the expense to free the purchase, and Card spend beside Shared spend.
- [ ] On a device, refund a shared purchase and check Shared spend drops by your part.
- [ ] Delete and import the statement again, then check the purchase still shows its expense.
- [ ] On two accounts, check the other person sees only the expense.

## Phase 8 — History and group lifecycle

- [x] **8.1** Any active member can edit an expense, as in Splitwise. The server checks the version the edit started from. If someone else saved first, the app shows both versions and overwrites nothing. Edit history lists who changed what and when. Notes, payers and shares are only marked as updated.
- [x] **8.2** Record full or partial refunds from the original purchase and choose who received the money. Each refund is divided by what is left of each share and can never exceed it. Amounts and people stay locked while a refund exists. Refunds after a settlement reopen the balance.
- [x] **8.3** Delete and restore an entry. Balances update both ways. A deleted entry stays readable to members and offers Restore. Restoring is refused when members have left or a refund no longer fits its original.
- [x] **8.4** Comment on an expense from its details. Everyone who can see the expense can read and add comments of up to 500 characters. People delete only their own, which erases the text. Deleted expenses and groups keep comments readable but accept no new ones.
- [x] **8.5** Any member can edit the group, invite, set the default split and change simplified payments. Owner labels are gone. A group whose creator deleted their account works again. An invitation is valid while its sender is in the group.
- [x] **8.6** Leave from group settings, or tap a member to remove them. Both are refused until that person is settled and link to the balances. They wait for the balances to load and offer a retry when they cannot. Their name and entries stay. Those entries are locked until they are invited back, and simplified payments cannot be switched off while an original debt names them.
- [x] **8.7** Delete a group for everyone from its settings, with a warning when money is still owed. Deleting waits for the balances, so the warning is never missed. It moves to Past groups, where any member can restore it.
- [x] Reviewed designs 12, 19, 23, 40, 107 and 108. Hide group is omitted. Group settings stay in the existing sheet.
- [x] The lifecycle migration ran on a disposable in-memory PostgreSQL with simulated Auth and Realtime. Verified comments, rights of members who did not create the group, leaving and removal with original and simplified debts, returning by invitation, locked entries, group deletion and restore, account deletion and denied access.
- [x] Emulator checks with one account on the live database. Verified adding and deleting a comment, an offline comment with one saved copy after retry, the discard warning, the leave and member screens with an open balance, group deletion and restore, the open balance warning, and a read-only expense in a deleted group.
- [ ] On two accounts, add a comment, delete it, and check the other person sees both changes.
- [ ] From an account that did not create the group, rename it, invite someone and change the default split.
- [ ] Try to leave with an open balance and check it links to the balances. Settle up, leave, check the group disappears, then join again with a new invite.
- [ ] Delete a shared group with an open balance. Check it leaves both totals and the other member can restore it.
- Hide, archive and transfer ownership were dropped to match Splitwise.
- [x] Reviewed designs 38, 39, 41, 42, 99, 100 and 101. Refund opens from the expense instead of a separate entry type screen, because it always needs an original purchase.
- [x] The migration ran on a disposable in-memory PostgreSQL with simulated Auth and Realtime. Verified edits, retries, stale versions, refund limits, delete, restore, a payment left after its expense is deleted, departed members and denied access. No live database change.
- [x] Emulator checks with one account on the live database. Verified add, edit, edit history, discard warning, a ₹600 refund across two people, an excessive refund, locked amounts, renaming with a refund, deletion blocked by a refund, offline delete with retry, and restore from Activity.
- [ ] On two accounts, open Edit on both phones, save on one, then save on the other. Check both versions appear. Check the other person sees each new balance.
- [ ] Refund ₹300 of a ₹3,600 dinner split three ways. Check each share drops by ₹100.
- [ ] Record a payment, then delete the expense it was for. Check the paid amount shows as owed back.
- [ ] Open a refund right after saving it and press Back. It should return to the expense. It once appeared to open the group and could not be repeated.
- [ ] Check light and dark themes and larger text.

## Phase 7 — Settlements

- [x] **7.1** Store repayments separately from expenses. Either participant can confirm an already completed payment or reverse its record. No second approval is required. Each action updates the ledger revision and activity. Only confirmed payments affect balances.
- [x] **7.2** Open Settle up from Split, friend details or group balances. Choose an outstanding amount, review the participants, ledger, amount and method, then record a partial or full INR payment. The app never transfers funds.
- [x] **7.3** Open Payment history or an Activity entry to view a receipt. Reversals retain both events and the original receipt.
- [x] **7.4** Preview a reminder on a receivable and open the system share sheet explicitly. Cancel without sending.
- [x] Reviewed against the coding practices. Back closes one step at a time and asks before leaving an unconfirmed payment. Refused payments show their reason instead of a retry. The list and the receipt are separate screens.
- [x] Every group type has its own cover, shown when creating a group, on the group screen, in invitations, balances and when leaving. This replaces the plain type row in designs 103 to 105. Group and friend covers use shades of the selected theme color, the same in light and dark mode.
- [x] The friend screen follows the group screen: the name beside Back, a balance card with the picture on its right, and expenses by month. The owner chose this card over the full-width cover in designs 002 and 015. Each amount is only what is between you and that friend. The card links to Settle up while money is owed, and to the balance in each group. Database tests matched these amounts with the group debts for 99 rows with several payers and a refund.
- [x] The friend expense migration is live. Emulator checks verified the amounts, View balances, Settle up, group links, expense details, Add expense and the Block sheet. The group screen kept its layout.
- [ ] On a device, check the friend screen in both themes, with a long name and with several months of expenses.
- [x] Friends and Groups use the same compact row. Tap a row for the balance, shared expenses and Add expense. The block icon on the friend screen opens a confirmation sheet, and Unblock stays in the list. Designs 013, 017 and 017a are updated. Earlier versions are in the reference folder.
- [ ] On a device, block a friend and check they move to Blocked. Repeat offline and check the sheet stays open with an error. Cancel, tap outside and press Back, then check nothing changed. Unblock.
- [ ] On a device, press Back from the reminder and the review. Go offline while recording, then check Back asks first and a retry saves one payment.
- [ ] Verify on two accounts that paying ₹300 against ₹800 leaves ₹500, paying the rest clears both balances, and reversing the last payment restores ₹500. Check that expenses stay unchanged and both screens refresh.
- [ ] Repeat for a direct debt, a shared group and a simplified three-person chain. Check that unrelated ledgers and currencies stay unchanged.
- [ ] Verify simultaneous submissions against one revision save only once, identical retries return the same receipt and a changed payload cannot reuse the request. Reject outsiders, self-payments, incorrect direction or currency and overpayments.
- [ ] Verify payment history pagination, participant-only reversal, and reminder preview and cancellation on a device.

## Phase 6 — Balances

- [x] **6.1** Derive member and pair balances from saved expenses. Check paid and owed totals per expense and reconcile each member against the suggested payments.
- [x] **6.2** Show net, receivable and payable amounts per currency, with separate empty, settled and unavailable states.
- [x] **6.3** Preview original and simplified payments. Any member can enable or restore suggestions for everyone. Activity records the change without editing expenses.
- [x] **6.4** Tap a friend’s name for the combined balance, direct and shared group details, links to groups and paginated expense history.
- [x] Disposable PostgreSQL with simulated Auth and Realtime checked a shared expense, friend history, owner-only changes and denied access for outsiders, spoofed identities and anonymous callers.
- [ ] On two devices verify opposite amounts. Have a friend owe you ₹500 in Goa, owe them ₹300 in Home and ₹200 directly. Check that View balances retains all three even at zero net.
- [ ] With three members, compare a chain of debts before and after simplification. Verify the same net per member, unchanged expenses and restoration on both devices.

## Live refresh

- [x] Refresh Split on private change notifications and reconnect. Cancel pending refreshes and leave the channel on lock or sign-out.
- [x] After a save, the button keeps loading until the data shown next has loaded from the server. The rest of Split reloads in the background.
- [x] A live update waits for a running reload instead of restarting it. Saved data shows at once, unless the server announced a change.
- [x] Group activity, deleted group history and payments use the same paged list as expenses and search. It loads 30 rows at a time and mounts only the rows near the screen.
- [x] Local PostgreSQL with simulated Auth and Realtime verified invitation delivery, active member updates, private blocks and denial for unrelated and anonymous users.
- [ ] On two signed-in devices, keep Split open. Send and accept an invite, rename a group and save a shared expense. Verify both screens update without reopening. Disconnect one phone, make another change and verify it catches up on reconnect.

## Phase 5 — Allocation and saving

- [x] **5.1** Allocate whole paise by largest remainder. Stable member IDs break ties even if the picker order changes.
- [x] **5.2** Check access, revision, active members, payer totals and allocation on the server. Save the expense, contributions, shares and one activity event together. Only active ledger members can read them. As agreed for Split, these shared records are server-readable and separate from the private vault.
- [x] **5.3** Form → Save → group or friend, or the details after an edit. A statement purchase is reviewed first. No separate saved screen. Reopen saved entries through Activity, group history or the friend’s screen. A retry after a lost response uses the original request ID and payload while the form is open. If the app closes, check history before starting a new draft.
- [x] **5.4** Equal, exact INR, percentages to two decimals, whole shares and extra costs with the remainder divided equally. The picker shows each allocation and flags shortages or excesses.
- [x] **5.5** Any member can save equal, percentage or weighted defaults for the group. Changed membership requires review. Existing expenses retain their original allocations. Friends can record direct IOUs with a named lender and borrower.

### Phase 5 verification

- [x] All 572 Jest tests passed across 76 suites, including double taps and a lost save response. Expo lint, TypeScript, formatting, diff checks and the Android JavaScript export passed.
- Reviewed designs 03, 22, 31–38 and 66. Balances across expenses and settlements are later phases.
- [x] Database tests passed on disposable PostgreSQL 18 with simulated Supabase authentication. Verified all five methods, IOUs, roles, rejected allocations, stale revisions, duplicate requests and deletion. Two concurrent saves using the same request produced one expense and one event.
- [ ] Device and live Supabase checks. Save ₹100 equally for three people and check ₹33.34 + ₹33.33 + ₹33.33. Compare the details on both accounts. Repeat with multiple payers and other methods. Verify invalid totals block submission, double taps create one entry and a retry after lost connectivity reopens the same expense.
- [ ] Set an owner default, add a member, and check the warning on a new draft. Confirm existing allocations stay unchanged. Record an IOU in each direction, then check the friend’s screen and Activity. Check both themes, small screens, Back, vault lock and account switching.

## Phase 4 — Expense draft

- [x] **4.1** Keep the ledger ID, title, INR amount, local date, category, optional note, participants and payers in memory. Convert decimal input to whole paise for validation and review.
- [x] **4.2** Open Split → + to choose a group or friend, or use Add expense directly. Default to today, active members and the signed-in payer. A card is optional.
- [x] **4.3** Select one payer or enter multiple contributions. Show the remaining amount or excess and require the total to match. Keep the draft when returning from pickers.
- [x] **4.4** Refresh membership before review, allow editing, and confirm discarding a changed draft. The protected route and account key clear local form state on lock or account change. No expense is saved, shared or added to activity.

### Phase 4 verification

- The user reported completing Phase 4 testing before Phase 5 began. The following walkthrough remains available for regression checks.
- [x] All 553 Jest tests passed across 74 suites. Expo lint, TypeScript and the Android JavaScript export passed. Coverage includes exact paise, mismatched totals, invalid dates, stale participants and loss of membership access.
- Design references 02, 03, 25–30 and 36. Reuse the native calendar for the local date. Statement imports, allocation, balances and saving stay in later phases.
- [ ] Device checks in light and dark mode. Enter ₹3,600, select participants, change the category and date, and add a note. Check ₹2,400 + ₹1,199.99 leaves ₹0.01. Increase the second payment to ₹1,200 and review. Edit, change the total, and verify the old payments cannot pass review.
- [ ] Check a single-payer expense with a friend, keyboard scrolling, Android Back from pickers, discard confirmation, retry after a connection failure, lock and account switching.

## Phase 3 — Invitations, friends and access

Database prerequisites are the [invitation migration](../../supabase/migrations/20261223080000_split_invitations.sql) followed by the [duplicate invitation fix](../../supabase/migrations/20261224080000_deduplicate_split_invitations.sql).

- [x] **3.1** Group members and prospective friends can issue single-use invitations bound to a verified email. They expire after seven days and the sender can revoke them under Sent. Only the recipient address digest and token digest are stored alongside the sender's private label. The form never searches accounts.
- [ ] **3.2** Implemented the system share sheet, received invitations, pasted links and an in-memory link handoff through login and unlock. The recipient sees the inviter, their own profile name and history disclosure before acceptance. Device checks are still pending.
- [x] **3.3** Friends supports pending requests, acceptance, decline, blocking and unblocking. Each accepted pair has one direct ledger. Blocking stops invitations while preserving shared history.
- [x] **3.4** Active members see the member list and earlier group activity. Every member can edit and invite. Invitation, revocation, decline and join events are recorded. Declines omit the recipient identity. Contact picking and a separate approval queue are deferred.

### Privacy and retention

Only the verified recipient may use either the inbox or the link. The system share sheet sends the link through an app the sender chooses. No automatic email is sent. A group member can see participants' display names and group events. No personal vault data is shared. With account deletion, private groups are deleted and remaining members retain shared history with the deleted actor anonymized. If the creator's account is deleted, the remaining members can keep using the group.

### Verification log

- Reviewed designs 09–11, 13, 15, 23 and 102. All 537 Jest tests passed across 72 suites. Lint and TypeScript passed. The Android JavaScript export passed before the duplicate invitation fix.
- Each sender can have one pending friend invitation and one pending invitation per group for the same email. The migration keeps the newest active link and revokes older duplicates. On device, repeat each send from a fresh form. Expect an email field warning, no share sheet and no extra inbox entry. Revoke and resend to verify a new link works.
- SQL tests passed on disposable PostgreSQL 18 with simulated Supabase auth and three synthetic accounts. Covered owner permissions, member reads, anonymous and outsider denial, expiry, revocation, decline, blocking, unverified addresses, retries, reversed friend requests and owner deletion.
- Two concurrent PostgreSQL sessions accepted the same invitation. Exactly one new member and one join event were recorded.
- Pending device checks. With account A, open a group → Invite people. Enter B's name and verified email. Open the shared link while signed out as B, sign in, unlock, review and accept. Check both accounts see the same group, roles and activity. Confirm C cannot use the link. Repeat with a revoked invite. Try Friends → Add friend, decline, accept a fresh invite, block and unblock. Check the paste fallback and the signed-in link flow.
- No live database change or OTA publication.

## Phase 2 — First private group

- [x] **2.1** Reviewed designs 01, 02, 08 and 103–105. Adopted the shared ledger model described below.
- [x] **2.2** Added ledgers, owner membership and an activity log. The same database transaction records each successful creation or edit once. A request ID and fingerprint on the event prevent duplicate retries.
- [x] **2.3** Added account-scoped queries with loading, retry, empty and populated states. The Activity tab shows the latest 30 group events. Each group has its own paged history.
- [x] **2.4** Added create and edit forms for Trip, Home, Couple and Other. Trip dates are optional. Start and end use native calendars with range limits and a Clear dates action. Only target builds that include the native date picker.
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
| 06    | Balances, group totals and optional simplification      | In progress |
| 07    | Record and verify settlements                           | In progress |
| 08    | Edit, refund, restore, comment and manage groups        | In progress |
| 09    | Share a purchase from a private statement               | In progress |
| 11    | Recurring expenses and reminders                        | In progress |
| 12    | Expenses, balances and payments in other currencies     | In progress |
| 13    | Search and charts                                       | In progress |
| 14    | Push notifications and their settings                   | In progress |
| 18    | Cross-feature release review                            | Planned     |

## Maintaining this tracker

Follow the [Splitwise rules](./split-impleentation.md#splitwise-rules) for product choices. Use the step numbers from the plan. Chunks 10 and 15 to 17 are [out of scope](./split-impleentation.md#roadmap). Add a checklist when starting each phase. Record what changed, test results, migration status, remaining device checks and the next action. Mark a step complete only after verifying its outcome. If blocked, record why and how to resume.

Update the plan only when scope, design or sequencing changes. Keep affected architecture diagrams current. Leave commits and deployments to the user.
