# Split implementation tracker

[Implementation plan](./split-impleentation.md) · [Build sequence](./split-impleentation.md#build-sequence) · [Verification requirements](./split-impleentation.md#verification)

**Phase 2 is implemented locally.** The migration has only run in a disposable database. Live Supabase and device verification are pending.

**Next step** — Apply the [group migration](../../supabase/migrations/20261222080000_create_split_groups.sql) in the intended Supabase environment before testing the app. Complete the Phase 1 device checks and the Phase 2 walkthrough below.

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
- Native calendar verification requires a new binary. Test selecting, cancelling, clearing, saving and reopening dates in both forms. Include a same-day trip.
- A temporary form test with a mocked service verified double-submit protection, retained input and original revision, reuse of the request ID after failure, and one back navigation on success.
- [Database checks](../../supabase/tests/split_groups.sql) passed on disposable PostgreSQL 18 with simulated Supabase auth roles and synthetic users. Covered creation, owner membership, retry, invalid dates, conflicts, activity protection, access denial and deletion. The SQL test is for a disposable database only.
- Device walkthrough pending. Create a trip with no saved cards, restart and reopen it. Edit its name and check both activity views. Test failed saves, Android Back and vault locking. Sign in as another account and check the list and the original group URL.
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
| 02    | Create, list and reopen a private group                 | In progress |
| 03    | Members, invitations and direct friendships             | Planned     |
| 04    | Draft an expense and review participants                | Planned     |
| 05    | Allocate and save an equal split, then advanced methods | Planned     |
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
