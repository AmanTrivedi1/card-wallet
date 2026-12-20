# Split implementation tracker

[Implementation plan](./split-impleentation.md) · [Build sequence](./split-impleentation.md#build-sequence) · [Verification requirements](./split-impleentation.md#verification)

**Phase 1 is implemented and awaiting device verification.** The emulator was locked at the vault screen.

**Next step** — Unlock the app and finish checks 1.2 and 1.5 with an account that has no saved cards. Then review the private group designs for step 2.1.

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
| 02    | Create, list and reopen a private group                 | Planned     |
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
