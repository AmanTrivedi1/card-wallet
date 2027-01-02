# Card Wallet — Mobile App Architecture & Low-Level Design

**Document status:** Project architecture and implementation baseline  
**Platform:** Android first  
**Project:** `card-wallet`  
**Audience:** Project owner, coding agents, and future contributors

---

# 1. Project Overview

Card Wallet is a private Android application that allows users to securely save, organize, and view their own payment-card information in one place.

The application is intended for private APK distribution. Publishing on the Google Play Store is not currently planned.

The application provides:

- User registration and login.
- A personal wallet containing saved cards.
- Manual card entry.
- Independent Android camera and NFC autofill for supported cards.
- Card details with masked and protected reveal states.
- One-tap copy of the card number, expiry and CVV while the vault is unlocked.
- Due-date reminders for credit cards.
- Manual Light and Dark modes with five accent colors or a custom one.
- Secure synchronization of encrypted records using Supabase.
- Account, application, and security settings.

**Important:** Card Wallet is a personal card-information vault, not a payment application. It never processes payments or initiates transactions. It stores the full card number and CVV so the user has everything in one place, but only **end-to-end encrypted** (see §8): Supabase and the app's operators can never read them. It never stores card PINs, OTPs or magnetic-stripe/track data.

---

# 2. Confirmed Product and Technology Decisions

| Area                | Decision                              |
| ------------------- | ------------------------------------- |
| Platform            | Android first                         |
| Distribution        | Privately shared APK                  |
| Framework           | React Native with Expo                |
| Language            | TypeScript                            |
| Navigation          | Expo Router                           |
| UI components       | React Native Reusables                |
| Styling             | NativeWind / Tailwind-style utilities |
| Icons               | Lucide React Native-compatible icons  |
| Visual theme        | Light or Dark with a chosen accent    |
| Design reference    | Local PNG and HTML screen designs     |
| Backend             | Supabase                              |
| Authentication      | Supabase Auth with custom app screens |
| Database            | Supabase PostgreSQL                   |
| IDE                 | VS Code                               |
| Android development | Android Studio and Android emulator   |

## 2.1 Important implementation decisions

1. Follow the existing Expo SDK and project configuration.
2. Use React Native components, not web components.
3. Use NativeWind for styling.
4. Reuse the primitives in `src/components/ui/`, which are compatible with React Native Reusables.
5. Use Expo Router for navigation.
6. Default to Dark with Lime. Respect the saved device preference.
7. Follow the supplied screen designs instead of inventing a different visual direction.
8. Implement the application incrementally. Do not create unnecessary abstractions or install every proposed dependency immediately.

## 2.2 Card feature decisions

| Area            | Decision                                                                                                                                                                                     |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Card types      | Credit and debit cards. Code name `PaymentCard`, table `payment_cards`, feature folder `src/features/cards/`                                                                                 |
| Sensitive data  | Full card number, CVV, expiry and name on card are stored, **end-to-end encrypted** on the device before upload                                                                              |
| Key model       | **Vault passphrase** (Bitwarden-style): the user sets a vault passphrase; it unlocks a random vault key; fingerprint/face unlocks day to day; a one-time recovery key is offered as a backup |
| Lost passphrase | Use the recovery key to reset the passphrase. Enrolled biometrics can still unlock the vault while the protected key remains available                                                       |
| Reminders       | Credit cards only, on the **payment due date** (N days before, default 2)                                                                                                                    |
| Copy            | Copying the number, expiry or CVV requires an unlocked vault; copied values expire on iOS or get a best-effort 30-second cleanup on Android                                                  |
| Never stored    | Card PIN, OTP, magnetic-stripe/track data, net-banking passwords                                                                                                                             |

---

# 3. Design Reference

The PNGs in [`docs/design/`](../design/) are the visual source of truth, with
Split screens in [`docs/design/split/`](../design/split/). The
[mobile-ui-ux skill](../../.claude/skills/mobile-ui-ux/SKILL.md) defines how to
follow them, the components to reuse and the states every screen needs. §10
maps routes to designs.

## 3.5 Design tokens

### Appearance

Profile opens the Appearance bottom sheet. A toggle beside the title switches between Light and Dark.
Below it are two tabs of equal height. In Colors, users choose one of five presets or enter a custom HEX color. Mono uses an off-white accent in
Dark mode and near-black in Light mode. The default is Dark with Lime. The device
setting applies across accounts and does not follow the operating system.

- `src/theme/colors.ts` defines the two base palettes and mode-specific accent
  shades. The same colors supply NativeWind variables, native props and navigation.
- In Size, three sliders with five steps change the text, the buttons and inputs, and the
  corners. `src/theme/sizes.ts` turns the steps into the variables that `global.css` multiplies
  its sizes by. Text never goes below 11 px, and text on the welcome page’s sample cards keeps its size.
  Back to normal clears the saved sizes. Unreadable sizes fall back to Normal and keep the colors.
- `AppThemeProvider` restores the preference before the navigator mounts.
  It also sets the status bar icon style. The native splash stays unchanged.
- `useAppearance` previews changes immediately. Done saves the mode, preset,
  optional original HEX color and optional sizes in SecureStore under `card-wallet.appearance`.
  Closing the sheet, pressing Back or leaving Profile on vault lock discards
  an unconfirmed preview.
- Custom colors accept six hexadecimal digits with an optional leading hash.
  The last valid preview stays visible during editing. Invalid input disables Done.
  Clearing the input restores the last preset. Selecting a preset clears the input.
  The palette adjusts the displayed shade toward black or white for at least
  4.5:1 contrast against raised surfaces and chooses black or white button text.
  Mode changes always start from the original HEX value.
- An invalid or unreadable preference falls back to Dark with Lime. A failed
  save leaves the sheet open for retry or cancellation.
- Payment cards use the shared `Card`, so they follow the mode and text size like
  the rest of the app. `CardSurface` keeps only the welcome page’s sample cards dark.

---

# 4. High-Level Architecture

The Android app uses Expo Router for navigation. Routes compose screens from
shared UI and feature hooks. The arrows below show which modules call or use
each other.

```mermaid
flowchart TD
    App["Expo Router screens and layouts"] --> UI["Shared UI components"]
    App --> Theme["AppThemeProvider and appearance preview"]
    Theme --> Preference["Device preference in SecureStore"]
    App --> Auth["AuthProvider and auth hooks"]
    App --> Vault["VaultProvider"]
    App --> Cards["Cards hooks and forms"]
    App --> Bills["Bills and reminder hooks"]
    Auth --> Session["Supabase Auth"]
    Session --> Storage["Session storage via SecureStore"]
    Vault --> Key["In-memory vault key"]
    Vault --> Bio["Optional biometric key in SecureStore"]
    Vault --> VaultSvc["Vault service"]
    VaultSvc --> VaultRows[("vaults")]
    Bills --> Query["useCards / TanStack Query"]
    Bills --> Local["Local notifications"]
    Cards --> Query
    Cards --> Camera["Android CameraX and bundled ML Kit"]
    Cards --> NFC["Android NFC and EMV reader"]
    Cards --> BIN["BIN lookup service"]
    BIN --> Edge["bin-lookup Edge Function"]
    Query --> Service["Cards service"]
    Cards -->|Get key while unlocked| Vault
    Cards -->|Save or decrypt| Service
    Service --> Rows[("payment_cards")]
    Service --> Crypto["Vault cryptography"]
    Vault --> Crypto
```

Supabase stores the vault and card rows. The in-memory card query holds
readable metadata and encrypted secrets. The Bills tab derives its list from
that same query. Profile reads the auth, vault and theme providers.

## 4.1 Architectural principles

1. Group screen behaviour, services and tests by feature.
2. Keep form validation in schemas and database calls in services.
3. Encrypt card secrets on the device before writing a card row.
4. Keep NFC, SecureStore, clipboard and notification calls in dedicated modules.
5. Keep card validation, billing calculations and cryptography independently testable.
6. Use the shared UI components and design tokens across screens.

---

# 5. Current Project Structure

Use the existing `src/` architecture and Expo Router entry point. Add folders
only when a feature needs them.

```text
src/
├── app/                              # Expo Router routes and layouts only
│   ├── (app)/                        # Signed-in screens; _layout guards them by vault state
│   │   ├── vault/setup.tsx           # Create passphrase + recovery key
│   │   ├── vault/unlock.tsx          # Passphrase / fingerprint unlock
│   │   ├── vault/recover.tsx         # Forgot passphrase: recovery key → new passphrase
│   │   ├── (tabs)/                   # Bottom tabs (custom TabBar)
│   │   │   ├── _layout.tsx           # Cards · Bills · Split · Analytics · Profile
│   │   │   ├── home.tsx              # Cards: greeting, stats, card list or empty state
│   │   │   ├── bills.tsx             # Bill dates: upcoming and paid bills
│   │   │   ├── split.tsx             # Groups, friends, invitations and recent activity
│   │   │   ├── analytics.tsx         # Analytics: month total, trend, cards, top categories
│   │   │   └── profile.tsx           # Name, email, lock vault, auto-lock, log out
│   │   ├── split/groups/             # Group, member, leave, delete and past group routes behind vault unlock
│   │   ├── split/expenses/           # Add, reopen, edit, refund, comment on, delete and restore an expense
│   │   ├── split/settlements/        # Choose a debt, record, payment history and one receipt
│   │   ├── split/search.tsx          # Find expenses by text and filters
│   │   ├── analytics/
│   │   │   ├── cards/[cardId].tsx    # One card: month or statement period, categories, recent
│   │   │   ├── breakdown.tsx         # Category donut or top merchants for a month
│   │   │   ├── split.tsx             # Shared spending: trend, categories and group totals
│   │   │   └── transactions.tsx      # Searchable history filtered by period, card and category
│   │   ├── cards/
│   │   │   ├── add.tsx               # Add a card and live preview
│   │   │   ├── saved.tsx             # Saved-card confirmation
│   │   │   ├── [cardId].tsx          # Card details: reveal, copy, edit, import statement, remove
│   │   │   └── edit/[cardId].tsx     # Edit card (same form as Add card)
│   │   └── statements/
│   │       ├── import.tsx            # Pick, unlock, read, review and save a statement PDF
│   │       └── [statementId].tsx     # One saved statement: spend, transactions, delete
│   ├── (auth)/                       # Signed-out screens (guarded)
│   ├── _layout.tsx                   # Fonts, splash, providers, route guards
│   ├── +native-intent.ts             # Capture Split links before route matching
│   ├── callback.tsx                  # Email link landing (unguarded)
│   ├── index.tsx                     # Startup redirect
│   └── reset-password.tsx            # Password recovery (unguarded)
├── components/
│   └── ui/                           # Generic UI, no feature logic
│       ├── back-button.tsx
│       ├── empty-state.tsx           # Picture, heading, description and actions
│       ├── offline-state.tsx         # No internet and nothing loaded yet
│       ├── illustrations.ts          # Themed SVG pictures for empty states
│       ├── card.tsx                  # Bordered box: content, summary, list, flush; tappable with onPress
│       ├── icon-button.tsx           # The one size for buttons with only an icon
│       ├── info-button.tsx           # Info icon that opens a short text in a sheet
│       ├── search-header.tsx         # Screen title whose search icon opens a field in its place
│       ├── filter-button.tsx         # Filter icon for the header; coloured when a filter is on
│       ├── filter-sheet.tsx          # Several filters in a sheet over the list they change
│       ├── step-transition.tsx       # Slide between the steps of one route
│       ├── button.tsx                # variants: primary, secondary, link; optional icon
│       ├── chip.tsx                  # Generic selectable pill
│       ├── field-label.tsx           # Uppercase label (with optional hint) for fields and option groups
│       ├── form-field.tsx            # label + input + error, wired to react-hook-form
│       ├── field-button.tsx          # Box like an input that opens a picker
│       ├── form-screen.tsx           # Safe area + keyboard + scroll layout for forms
│       ├── input.tsx                 # type: text, email, password (with show/hide)
│       ├── notice.tsx
│       ├── retry-notice.tsx          # Failed load inside a screen, with Try again
│       ├── loading-state.tsx         # Spinner for waits with no known layout
│       ├── skeleton.tsx              # Grey shape with a shimmer for loading content; can take a text style
│       ├── skeleton-group.tsx        # The "Loading" label for its skeletons
│       ├── field-skeleton.tsx        # A label with a grey field below it
│       ├── status-badge.tsx          # Outcome of an action: saved, removed
│       ├── screen-actions.tsx        # Bottom-aligned actions inside scrollable forms
│       ├── screen-header.tsx         # Screen title, with optional Back, small line above, subtitle and action
│       ├── screen-header-skeleton.tsx # The same header while a name is loading
│       ├── screen-footer.tsx         # Main action fixed below scrolling content
│       ├── bottom-sheet.tsx          # Slide-up panel over a dimmed screen
│       ├── confirm-sheet.tsx         # Confirm a final action (log out, remove card)
│       ├── settings-row.tsx          # Row in a grouped settings list
│       ├── tab-bar.tsx               # Fixed bottom tab bar
│       ├── screen.tsx                # Safe area + scroll layout for screens without a form
│       ├── screen-area.tsx           # Safe area for screens with their own list
│       └── status-screen.tsx         # Full-screen loading / message / error state
├── features/
│   ├── admin/                        # Admin area: people, versions and messages to everyone
│   ├── analytics/
│   │   ├── __tests__/                # Mirrors utils/; fixtures/ holds synthetic rows
│   │   ├── components/               # Dashboard, card, breakdown and history views; bars and donut
│   │   ├── hooks/                    # Shared data hook plus one hook per screen
│   │   └── utils/                    # Months, coverage, aggregation, periods (all pure)
│   ├── auth/
│   │   ├── __tests__/                # Schemas and auth utilities
│   │   ├── components/               # Authentication forms and password feedback
│   │   ├── hooks/                    # Forms, identity and session refresh
│   │   ├── providers/                # AuthProvider and useAuth
│   │   ├── services/auth.service.ts  # Supabase Auth calls
│   │   └── utils/                    # Auth errors, password strength and link parsing
│   ├── bills/
│   │   ├── __tests__/                # Bill schedule and reminders
│   │   ├── components/               # Bill list and rows, paid sheet and tick, Home banner
│   │   ├── hooks/                    # useBills, useBillPayment, useBillAmount and reminder syncing
│   │   ├── bills.constants.ts        # Reminder scheduling limits
│   │   ├── bills.messages.ts         # Bills screen and reminder copy
│   │   ├── bill-reminders.ts         # Local notification planning
│   │   └── bill-schedule.ts          # Upcoming and paid bills (date maths is in utils/date.ts)
│   ├── cards/
│   │   ├── __tests__/                # Feature tests, including nfc/, services/ and utils/
│   │   ├── components/               # Card faces, forms, details and wallet UI
│   │   ├── hooks/                    # Card queries, mutations and form state
│   │   ├── camera/                   # Camera UI, lifecycle and OCR parsing
│   │   ├── nfc/                      # NFC sheet, hook, nfc-reader.ts and emv-reader.ts
│   │   ├── services/                 # cards.service.ts and bin-lookup.service.ts
│   │   └── utils/                    # Card numbers, expiry, display and BIN prefill
│   ├── profile/                      # Appearance sheet, hooks and messages
│   ├── releases/                     # Android APK updates and installation reports
│   ├── split/dashboard/              # Local selection of Groups, Friends and Activity
│   ├── split/groups/                 # Group edits, ledger, history, leave, remove, delete and restore
│   ├── split/invitations/            # Scoped inbox, sharing, review and membership
│   ├── split/friends/                # Friend expenses, balances by group and invitation blocking
│   ├── split/expenses/               # Currency choice, allocations, defaults, IOUs, edits, refunds, comments and edit history
│   ├── split/recurring/              # Repeat choice, shared bill list and its reminders
│   ├── split/search/                 # Expense search and its filters
│   ├── split/notifications/          # Links this phone to the signed-in account for push
│   ├── split/spending/               # Shared spending totals, shown by analytics/
│   ├── split/settlements/            # Repayment review, reminders, receipts and reversals
│   ├── split/shared/                 # Currencies, exact money, unlocked user, requests and parts used by group and friend screens
│   ├── statements/
│   │   ├── __tests__/                # Mirrors pdf/, parsing/ and utils/; fixtures/ holds synthetic statements
│   │   ├── components/               # Import intro and status, file row, password sheet
│   │   ├── hooks/                    # useStatementImport, useStatementFile, password form
│   │   ├── parsing/                  # One generic parser: text lines, shared labels, summary and rows
│   │   ├── pdf/                      # Hidden WebView host, bridge, extraction session
│   │   └── utils/                    # File checks, money, dates, classification, reconciliation
│   └── vault/
│       ├── __tests__/                # Schemas and security/
│       ├── components/               # Recovery key display
│       ├── hooks/                    # Setup, unlock and recovery forms
│       ├── providers/                # VaultProvider and useVault
│       ├── security/                 # vault-crypto.ts and vault-key-storage.ts
│       └── services/vault.service.ts # Supabase vault records
├── lib/                              # Supabase, session storage, notifications and infrastructure
├── theme/                            # Palettes, provider, storage, typography and navigation
├── utils/                            # cn.ts, date.ts and format.ts
└── providers/
    └── app-providers.tsx             # Composes every app-wide provider
global.css                            # Design tokens (colors, type, radii, ...)
supabase/
├── migrations/                       # Database schema changes (SQL), applied in order
└── functions/bin-lookup/             # JWT-protected BIN lookup Edge Function
```

## 5.1 Folder responsibilities

- `src/app/`: Route definitions and layouts. Route files lay out screens from
  components and call one hook; no validation, API calls or business rules.
- `src/components/ui/`: Generic, reusable UI. Never imports from `features/`.
- `src/features/<feature>/` groups related UI, hooks and services. Keep shared
  feature types, validation schemas, constants and copy at the feature root.
  Place tests in the feature's `__tests__/` folder.
- Loading skeletons live beside the component they match, as `<name>-skeleton.tsx`.
- `src/lib/` holds infrastructure such as Supabase, storage and notifications.
- `src/theme/` owns appearance preferences, palettes, font names, icon sizes and navigation styling.
- `src/utils/` holds helpers shared across features.
- `src/providers/`: Composition of app-wide providers only. A provider that
  belongs to a feature lives in that feature's `providers/` folder.
- `global.css` maps theme variables to utility classes and defines card artwork, type and radii. Read native colors through `useTheme().colors`.
- `assets/`: Application fonts, images and icons.
- `docs/design/`: Original visual references. Do not modify these files during
  ordinary UI implementation.

Create future feature folders such as `analytics/` only when their
implementation begins. Do not add empty or speculative architecture.

## 5.2 Naming conventions

| What                            | Convention                                           | Example                                       |
| ------------------------------- | ---------------------------------------------------- | --------------------------------------------- |
| Descriptive modules and folders | Lowercase kebab-case                                 | `auth-errors.ts`, `bill-schedule.ts`          |
| Standard feature modules        | `<feature>.<role>.ts`                                | `auth.schemas.ts`, `cards.types.ts`           |
| Services                        | `<name>.service.ts`                                  | `auth.service.ts`, `bin-lookup.service.ts`    |
| Unit tests                      | Mirror the module name with a `.test` suffix         | `emv-reader.test.ts`, `cards.schemas.test.ts` |
| Routes                          | Expo Router rules (kebab-case, `(group)`, `_layout`) | `reset-password.tsx`                          |
| Components                      | PascalCase, named export (routes use default export) | `export function PasswordInput`               |
| Component props type            | `<Component>Props`; exported from `components/ui`    | `PasswordInputProps`                          |
| Route screens                   | `<Name>Screen`, layouts `<Name>Layout`               | `LoginScreen`, `AuthLayout`                   |
| Hooks                           | `use` + PascalCase, file `use-*.ts`                  | `useLoginForm` in `use-login-form.ts`         |
| Booleans                        | `is` / `has` / `should` prefix                       | `isSubmitting`, `isRecoveryPending`           |
| Constants                       | UPPER_SNAKE_CASE                                     | `MIN_PASSWORD_LENGTH`                         |
| Feature-only components         | Prefixed with the feature                            | `AuthHeading`, `AuthScreen`                   |

Kebab-case file names match Expo Router routes and React Native Reusables
(`components.json` installs components as `components/ui/<name>.tsx`), and avoid
case-only renames, which Git on Windows and macOS doesn't notice.

**Imports:** use `./` only for files in the same folder; use the `@/` alias for
everything else. Never use `../`.

**Spacing:** components don't set their own outer margins. The parent screen
passes them through `className` (e.g. `<Notice className="mt-4" />`).

## 5.3 Test placement

Each feature owns one `__tests__/` directory. Mirror the implementation's
subfolders inside it. The shared `src/lib/` and `src/utils/` folders follow
the same rule. Create a test folder when adding its first test. Jest runs only `*.test.ts(x)`
files, so shared test data can live in `__tests__/fixtures/` and must be
synthetic.

| Implementation under `src/`                     | Test under `src/`                                              |
| ----------------------------------------------- | -------------------------------------------------------------- |
| `features/auth/utils/auth-errors.ts`            | `features/auth/__tests__/utils/auth-errors.test.ts`            |
| `features/bills/bill-schedule.ts`               | `features/bills/__tests__/bill-schedule.test.ts`               |
| `features/cards/services/bin-lookup.service.ts` | `features/cards/__tests__/services/bin-lookup.service.test.ts` |
| `features/vault/security/vault-crypto.ts`       | `features/vault/__tests__/security/vault-crypto.test.ts`       |
| `utils/date.ts`                                 | `utils/__tests__/date.test.ts`                                 |

Use the `@/` alias to import the implementation from a test. For example,
`features/cards/__tests__/nfc/emv-reader.test.ts` imports
`@/features/cards/nfc/emv-reader`. Keep test files outside the route tree.

## 5.4 Feature boundaries

Routes compose feature components and hooks. Shared UI and utilities stay
independent of features. The vault uses the authenticated session. Cards use
the vault for encryption. Bills read saved cards and statements and provide
due dates to the wallet. Keep scheduling in bills and card persistence in cards.
Statements import credit card statement PDFs on the device and may read
cards, never the other way around. Home combines cards and bills.

---

# 6. Main Application Flows

## 6.1 Application startup and authentication

The root layout loads fonts and mounts the providers. The splash screen stays
up until Supabase emits `INITIAL_SESSION`. A font load failure shows a restart
message. The index route then checks password recovery before normal routing.

```mermaid
flowchart TD
    Start["Restore Supabase session"] --> Index{"Password recovery pending?"}
    Index -->|Yes| Reset["Reset account password"]
    Reset -->|User updated| Index
    Index -->|No| Session{"Session present?"}
    Session -->|Yes| Gate["Signed-in layout checks vault status"]
    Session -->|No| Intro["Intro then Welcome"]
    Intro --> Form["Log in or create account"]
    Form -->|Session issued| Gate
    Form -->|Error| Error["Show error and allow retry"]
    Error --> Form
    Form -->|Confirmation required| Mail["Check email"]
    Form -->|Forgot password| Request["Request reset email"]
    Request --> Mail
    Mail -->|Open link| Callback["Verify link on callback route"]
    Callback -->|Success| Index
    Callback -->|Invalid or expired| Back["Back to Log in"]
    Back --> Form
```

### Vault access

`VaultProvider` loads the user's vault record and local biometric-key flag in
parallel. The signed-in layout restricts routes according to the resulting
status. Resetting the account password does not reset the vault passphrase.

```mermaid
flowchart TD
    Load["Load vault and biometric flag"] --> State{"Vault status"}
    State -->|Error| Retry["Vault unavailable"]
    Retry -->|Try again| Load
    State -->|Needs setup| Setup["Choose passphrase and save recovery key"]
    Setup -->|Confirm| Create["Create vault with two wrapped keys"]
    Create -->|Success| Open["Unlocked vault"]
    State -->|Locked| Unlock["Unlock screen"]
    Unlock -->|Passphrase| Unwrap["Unwrap vault key locally"]
    Unlock -->|Biometrics available| Read["Read protected key from SecureStore"]
    Unlock -->|Forgot passphrase| Recovery["Verify recovery key and choose a new passphrase"]
    Recovery --> Rewrap["Rewrap the same vault key and update vaults"]
    Unwrap -->|Success| Open
    Read -->|Success| Open
    Rewrap -->|Success| Open
    State -->|Unlocked| Open
    Open --> Pages["Cards, Bills, Split, Analytics, Profile and card screens"]
    Pages --> Split["Split groups and recent activity"]
    Split --> Ledger["Group ledger, members and history"]
    Split --> ChooseLedger["Choose a group or friend"]
    ChooseLedger -->|From a card purchase| PickPurchase["Choose a card and purchase"]
    StatementPurchase["Purchase in a saved statement"] --> PreviewPurchase
    PickPurchase --> PreviewPurchase{"Already shared?"}
    PreviewPurchase -->|Yes| ExpenseDetail
    PreviewPurchase -->|No, review shared details| ChooseLedger
    ChooseLedger --> DraftExpense["Draft expense in memory"]
    Ledger --> DraftExpense
    Split -->|Friend row| DraftExpense
    DraftExpense --> CheckExpense{"Active participants and payments match the total?"}
    CheckExpense -->|Correct selections or retry| DraftExpense
    CheckExpense -->|Yes| WriteExpense["save_split_expense checks access, request ID, revision and amounts"]
    CheckExpense -->|Yes, from a private statement| ReviewExpense["Review payments, allocations and visibility"]
    ReviewExpense -->|Edit| DraftExpense
    Ledger -->|Any member| Defaults["Equal, percentage or weighted group default"]
    Defaults -->|New drafts only| DraftExpense
    ReviewExpense -->|Save| WriteExpense
    Defaults -->|Save rule| WriteExpense
    WriteExpense -->|Conflict| DraftExpense
    WriteExpense -->|Unconfirmed| RetryExpense["Retry the same request and payload"]
    RetryExpense --> WriteExpense
    WriteExpense -->|Default and event| Ledger
    WriteExpense -->|New expense, payments, shares and event| SavedExpense["Return to the group or friend, newest first"]
    WriteExpense -->|Edited expense| ExpenseDetail["Read member-visible expense details"]
    SavedExpense -->|Tap| ExpenseDetail
    Ledger -->|History| ExpenseDetail
    Split -->|Activity or friend history| ExpenseDetail
    Split --> SearchExpenses["Search expenses through Row Level Security"]
    Ledger -->|This group only| SearchExpenses
    SearchExpenses --> ExpenseDetail
    Pages -->|Analytics| SharedSpending["Shared spending from split_spending"]
    Ledger -->|Group totals| SharedSpending
    SharedSpending -->|Same filters| SearchExpenses
    ExpenseDetail -->|Edit, any active member| DraftExpense
    WriteExpense -->|Expense changed or deleted| CompareExpense["Show latest and own version"]
    CompareExpense -->|Continue with own version| DraftExpense
    CompareExpense -->|Use latest| ExpenseDetail
    ExpenseDetail --> EditHistory["Edit history from split_activity changes"]
    ExpenseDetail -->|Purchase only| RefundPreview["Preview the refund by remaining shares"]
    RefundPreview --> WriteRefund["record_split_refund recomputes the preview and caps the total"]
    WriteRefund --> ExpenseDetail
    ExpenseDetail -->|Delete or restore| ToggleExpense["set_split_expense_deleted checks version, refunds and members"]
    ToggleExpense --> ExpenseDetail
    ExpenseDetail --> Comments["Comments, readable by every member"]
    Comments -->|Add or delete own| WriteComment["add_split_comment and delete_split_comment check membership and author"]
    WriteComment --> Live
    WriteRefund --> Live
    ToggleExpense --> Live
    DraftExpense -->|Discard, lock or account switch| ClearExpense["Clear draft"]
    Ledger -->|Any member| Invite["Invite by verified email and share link"]
    Split -->|Add friend| Invite
    Invite --> Pending{"Already pending for this sender, email and purpose?"}
    Pending -->|Yes| ExistingInvite["Keep the active link and show a warning for a new request"]
    Pending -->|No| Inbox["Recipient inbox or link after sign-in and unlock"]
    Inbox --> Review["Verify recipient, expiry and status. Show identity and history scope"]
    Review -->|Accept| Join["Recheck and lock invitation in PostgreSQL"]
    Join -->|Group| Ledger
    Join -->|Friend| Pair["One direct ledger per pair"]
    Review -->|Decline or block| Closed["No new access"]
    Split --> NewGroup["Create group"]
    Ledger -->|Any member| EditGroup["Edit group with expected revision"]
    Ledger -->|Leave or remove someone| CheckSettled["remove_split_member locks the ledger and checks that person is settled"]
    CheckSettled -->|Unsettled| Suggestions
    CheckSettled -->|Settled| Departed["Access ends, name and entries stay, new invite can bring them back"]
    Departed --> Live
    Ledger -->|Any member, expected revision| DeleteGroup["set_split_group_deleted hides or restores the group for everyone"]
    DeleteGroup --> PastGroups["Past groups"]
    PastGroups -->|Restore| DeleteGroup
    DeleteGroup --> Live
    NewGroup --> SaveGroup["save_split_group checks identity and writes group + event atomically"]
    EditGroup --> SaveGroup
    SaveGroup --> Ledger
    SaveGroup --> Live["Private Split refresh signal per affected account"]
    WriteExpense --> Live
    Inbox --> Live
    Join --> Live
    Live -->|Unlocked, on change or reconnect| RefreshSplit["Refresh active Split queries through existing permissions"]
    RefreshSplit --> Balances["split_balances aggregates active entries by currency and reverses refunds"]
    Balances --> DashboardTotals["Dashboard, group and friend balances"]
    DashboardTotals --> FriendDetail["Friend expenses by month from split_friend_history, with balances by group on their own screen"]
    DashboardTotals --> Suggestions["Compare original and simplified payments"]
    DashboardTotals --> Settle["Choose a debt by ledger, participant and currency"]
    Settle -->|Receivable only| Reminder["Preview reminder and share manually"]
    Settle -->|Either participant reviews| Record["record_settlement locks the ledger and checks revision and debt"]
    Record -->|Refused: changed, invalid or no access| Settle
    Record -->|No answer| RetryPayment["Retry the same request ID, confirm before leaving"]
    RetryPayment --> Record
    Record --> Receipt["Confirmed payment and activity, no funds moved"]
    Receipt --> Live
    Receipt --> History["split_payment_history with membership checks"]
    History -->|Either participant| Reverse["reverse_settlement retains the original record"]
    Reverse --> Live
    Suggestions -->|Any member, expected revision| Preference["Save group preference and activity only"]
    Preference --> Live
    Pages -->|Manual lock or background timeout| Lock["Clear active key and query cache"]
    Lock --> Unlock
    Pages --> Logout{"Sign-out successful?"}
    Logout -->|No| ErrorNotice["Keep session and show retryable error"]
    Logout -->|Yes| Reset["Reset vault and cache, remove biometric key and cancel reminders"]
```

A failed setup, unlock or recovery shows an error on the current form.
Returning after **more than five minutes in the background** locks an open
vault. Locking wipes the active key buffer and invalidates the session token.
Only an unlock that started in the current session can install a key. Signing
out or switching accounts also resets loaded vault data, retry state and the
unlocked user ID, clears the query client and requests cancellation of reminders.
The vault session is created once per provider. Its background timestamp survives
an unlock that finishes while the app is away. Biometric cleanup runs after pending
enrollment and retries both deletions once. Persistent failures disable biometric
access in memory and attempt to save a revocation flag for the next login.
Profile, vault setup
and unlock show sign-out errors and allow retry if authentication remains active. Sign-out covers this phone only and works offline.

## 6.2 Adding a card

The plus button opens the editable form immediately. Scan opens the camera and NFC opens the contactless sheet. Each action appears
only when its reader is available. Neither starts the other automatically.

```mermaid
flowchart TD
    Add["Open Add Card"] --> Form["Editable card form"]
    Form -->|Type details| Review["Review fields and enter CVV"]
    Form -->|Scan| Permission{"Camera permission?"}
    Permission -->|Denied or cancelled| Form
    Permission -->|Granted| Frame["Horizontal by default or Vertical with positional OCR"]
    Frame --> Capture["Frame card and press shutter"]
    Capture -->|Unique valid number| Fill
    Capture -->|Unreadable or timed out| Retry["Retry camera or enter manually"]
    Retry --> Form
    Retry --> Permission
    Capture -->|Close| Form
    Form -->|NFC| Check{"NFC enabled?"}
    Check -->|No| Disabled["Turn on NFC sheet"]
    Disabled -->|Open settings and return| Check
    Check -->|Yes| Scan["Wait for a contactless card"]
    Scan -->|Valid card number| Fill["Fill number and available expiry or name"]
    Fill --> Review
    Scan -->|Read error or 30-second timeout| Failed["Show retry option"]
    Disabled -->|Settings failed to open| Failed
    Failed -->|Try again| Check
    Disabled -->|Enter manually| Form
    Failed -->|Enter manually| Form
    Scan -->|Cancel or enter manually| Form
```

Closing the sheet, leaving the screen or backgrounding during a scan cancels
the active request. Returning from NFC settings starts a fresh check. A scan
never saves a card. When a scan replaces a different nonempty number, the
form clears the old CVV and any missing expiry or cardholder name.
Changing the BIN resets automatic suggestions and preserves manual edits.

### Camera capture on Android

The local Expo module in `modules/card-camera` uses CameraX and bundled ML Kit Latin text recognition.
The shutter selects one frame for in-memory cropping and recognition. No photo is saved or uploaded.
Horizontal keeps the landscape frame and automatic reading order. With positional OCR,
the user can switch to a portrait frame. Vertical requires a single stack of four aligned
four-digit rows, read top to bottom. A retry keeps the selected mode.
It keeps the original text for name and expiry detection. Earlier APKs still use the text-only reader.
The parser accepts one valid number and optional expiry and name. It never fills CVV.
Both readers call `applyScan`. The user reviews the result before saving. Camera startup and
reading each time out after 15 seconds. Closing, losing focus or backgrounding discards pending results.
A new native build is required for camera support. Older binaries keep their existing entry methods.
`readImage` reads the text of one picture on the phone, for a shared payment receipt.

### Sharing into the app

`useSharedContent` in `lib/shared-content.ts` checks for something shared after the unlock and whenever the app
returns to the front. A file is a statement PDF and opens `statements/import`. A picture or text is a payment
receipt and opens `split/receipt`. It doesn't use the `cardwallet://expo-sharing` link: that link needs the
text resource `share_into_scheme`, which the preview APK loses when unused resources are removed. Something
that arrives just before the vault locks itself opens after the unlock. `readSharedContent` always deletes the
shared copy.

A shared PDF is moved into the app cache, and the import deletes it like a picked file. The route gets only a
random ID, never the file's path, so a link can't point the import at another file.

`readSharedReceipt` reads the picture or text on the phone. `parseReceipt` finds the name, amount, date and transaction ID. The text reader can turn ₹ into
a digit, so ₹99 was read as 799. When no reading confirms the amount, the person picks between the two or
types another one.

The receipt becomes a `PurchaseDraft`, kept only in memory and dropped when the vault locks after it was shown. It uses
the group picker and expense form of card purchases. Its `source` is a keyed hash of the transaction
ID, saved in `split_purchase_links`, so sharing the same receipt again shows the expense it became. Two payments of the
same amount to the same person have different IDs, so both can be added. A receipt without a readable ID
is never refused.

### Lookup and save

Both typed and scanned numbers trigger the same optional BIN lookup (§7.1).
It uses the first six digits until eight are available, with a 500 ms debounce.
The form remains usable if the lookup fails.

```mermaid
flowchart TD
    Form["Editable card form"] -.->|Number changes| Bin["Look up BIN prefix when available"]
    Bin -->|Matching result| Suggest["Suggest bank, card name and type where eligible"]
    Suggest -.-> Form
    Form -->|Tap Save card| Valid{"Form passes Zod validation?"}
    Valid -->|No| Errors["Show field errors"]
    Errors --> Form
    Valid -->|Yes| Encrypt["Encrypt secrets with the unlocked vault key"]
    Encrypt --> Mutation["Submit encrypted row and metadata to TanStack Query"]
    Mutation --> Insert["Save metadata, encrypted payload and nonce into payment_cards, with one card ID per form"]
    Encrypt -->|Error| Fail["Show save error and keep form open"]
    Insert -->|Error| Fail
    Fail --> Form
    Insert -->|Success| Invalidate["Invalidate the cards query"]
    Invalidate --> Saved["Show saved card confirmation"]
    Saved -->|Go to my cards| Home["Home"]
    Saved -->|Add another card| Form
```

The card list uses `["cards", userId]`. While locked or signed out, the hook
uses an inactive key with `skipToken`. Reads, writes and invalidation target
the originating account. Supabase RLS still enforces ownership. Add and Edit
build the encrypted row before calling `mutateAsync`, keeping raw secrets and
the vault key out of mutation variables.

Editing uses the same form populated from the decrypted record. A successful
update invalidates the cards query and goes back. Confirming removal deletes
the row, invalidates the query and returns to Home.

## 6.3 Revealing card details

The details screen requires an unlocked vault. `useCard` selects a card by ID
from the current user's list. The screen handles loading, query errors and a missing
card before displaying details. The sequence starts with a loaded card.

```mermaid
sequenceDiagram
    actor U as User
    participant UI as Card details
    participant S as Card secrets hook
    participant V as VaultProvider
    participant C as Cards service
    UI->>S: Read card face details
    S->>V: Get active vault key
    V-->>S: In-memory key
    S->>C: Decrypt and validate the card payload
    C-->>S: Card secrets
    S-->>UI: Keep name and expiry for the face
    UI-->>U: Mask number and CVV
    U->>UI: Tap Reveal
    UI->>S: Request secrets for this card
    S->>V: Get active vault key
    V-->>S: In-memory key
    S->>C: Decrypt and validate the card payload
    alt Success
        C-->>S: Card secrets
        S-->>UI: Set temporary reveal state
        UI-->>U: Show number and CVV
        Note over UI: Hide on tap, after 30 seconds, on screen blur or app inactivity
        UI->>UI: Clear reveal state
    else Decryption or validation fails
        C-->>S: Error
        S-->>UI: Report failure
        UI-->>U: Keep values masked and show error
    end
```

Reveal uses the existing card record and unlocked key. It does not trigger a
separate biometric prompt or database read. The app requests screen capture
protection on card details, Add/Edit, vault setup, unlock, recovery, login,
registration and password reset. Each mounted form uses its own capture key
so leaving one screen does not remove another screen's protection.

**Copy** works independently of Reveal on Card Details. The app
decrypts the payload locally and copies only the selected number, CVV or
expiry. The same helper handles the recovery key. Android copies use the
sensitive flag. After 30 seconds the helper compares the clipboard text and
copy revision before clearing. A background copy waits for the app to regain focus.
A denied read or write gets one foreground retry. New copies cancel older retries.
Cleanup is best effort because the OS may suspend the app
or deny reads, and a read and clear are separate operations. iOS uses local-only
clipboard items with a native 30-second expiry.

## 6.4 Bills and local reminders

The Bills tab and Home use the same saved cards. Credit cards with a due day
appear in the list even when reminders are off.

```mermaid
flowchart TD
    List["Card list loads or changes"] --> Dates["Calculate next due date for each eligible credit card"]
    Dates --> Sorted["Sort by days until due"]
    Sorted --> Home["Show nearest unpaid bill on Home"]
    Sorted --> Bills["List upcoming bills in Bills"]
    Bills -->|Tap a row| Details["Open card details"]
    List --> Plan["Plan up to three future alerts for unpaid bills of eligible cards with reminders on"]
    Plan --> Any{"Any alerts planned?"}
    Any -->|Yes| Permission{"Notification permission granted?"}
    Permission -->|No| Stop["Skip scheduling"]
    Permission -->|Yes| Sync["Queue schedule replacement"]
    Any -->|No| Sync
    Sync --> Changed{"Dates or notification text changed?"}
    Changed -->|No| Keep["Keep existing schedule"]
    Changed -->|Yes| Replace{"All new alerts scheduled?"}
    Replace -->|Yes| Remove["Cancel previous reminders"]
    Replace -->|No| Rollback["Cancel newly added alerts and keep previous reminders"]
```

Due days beyond the end of a short month fall on its last day. Alerts
use 10:00 local time on the due date minus the selected lead time.
`useBillReminderSync` runs in the signed-in layout, so the Bills tab does
not need to be open.

A tick beside a bill marks it as paid after a confirmation, and tapping it again
undoes that. The app stores only the paid bill's due date in `paid_due_date`.
The bill moves to Paid, its reminder is skipped and Home shows the next unpaid
bill. The next month's date differs, so that bill is unpaid without any reset.
The amount comes from an imported statement due within a week of the bill date.
It is decrypted on the phone and never saved in a readable column.

Shared bills are repeating Split expenses. They have their own list in the Bills
tab and their own reminders, one day before. Each scheduled notification carries
its kind, `card` or `shared`, so replacing one list keeps the other. The app only
reads `split_recurring`. An hourly `pg_cron` job runs
`split_private.add_due_bills()`, which adds each due expense once.

Push covers what other people do. After unlock, `usePushRegistration` saves the
phone’s Expo push token through `register_push_device`. Each row in `push_devices`
belongs to one login session and is deleted with it. A signed-out app also deletes
its token, which covers an offline sign-out.

Every Split change writes one `split_activity` row. For expenses, refunds, comments and
payments, a trigger on that table sends a push to the other active members through `pg_net`,
which starts only after the change is committed. A push that fails never undoes the change.
People who blocked the actor or were blocked by them get nothing. `split_private.push_text` writes the
text for each reader, with names, the expense title and amounts, but never a comment. `data` holds
only the expense or payment ID. `useNotificationTap` opens it after the unlock.
`push_settings` holds each person’s switches for expenses, comments and payments, and
`split_muted_groups` the groups they muted. The trigger checks both, and no row means everything is on.
Repeating bills send no push, because the server adds them at night and the app reminds about them.

Expo reports phones that are gone in a ticket or a receipt. `split_private.push_checks` remembers
which request belongs to which phone, and an hourly `pg_cron` job removes those phones.

## 6.5 Importing a statement PDF

Phases 1 to 3 of the [analytics plan](../features/analytics-plan.md). Credit
card details open the import screen.

```mermaid
flowchart TD
    Pick["Choose PDF"] --> Picker["System picker copies one PDF into the app cache"]
    Picker -->|Cancelled| Keep["Keep current selection"]
    Picker --> Check{"Real size 1 byte to 20 MB and %PDF- header in first 1 KB?"}
    Check -->|No| Reject["Delete the copy and show the reason"]
    Check -->|Yes| Send["Send the bytes to the hidden pdf.js page"]
    Send --> Locked{"Password needed or wrong?"}
    Locked -->|Yes| Sheet["Password sheet"]
    Sheet -->|Unlock| Send
    Sheet -->|Cancel| Wait["Show Enter password"]
    Locked -->|No| Read["Read positioned text page by page"]
    Read -->|Damaged, scanned, over 50 pages or 30 s| Failed["Show the reason"]
    Read --> Parse{"Known bank, details found and totals reconcile?"}
    Parse -->|No| Reason["Show why the statement was not read"]
    Parse -->|Yes| Done["Show period, card, transaction count and total due"]
```

pdf.js runs in an invisible WebView built from `scripts/pdf-host/` by
`npm run build:pdf-host` into `pdf/pdf-host.generated.ts`. Its page policy
blocks all network access, navigation is limited to the page itself, and
storage, cookies and new windows are off. Messages in both directions are
size-checked and validated, and replies from older jobs are ignored.

The password goes straight to pdf.js and is cleared from the form at once; it
is never kept in state or logged. "Remember in my vault" is only recorded for
now; storing the password comes in Phase 4. Leaving the screen, locking the
vault or signing out unmounts it, which cancels the read, drops the extracted
pages and deletes the cached copy. Only that app-cache copy is ever deleted.
The screen and its password sheet block screenshots.

**Review and save (Phase 4).** A parsed statement opens the review in the same
screen, so nothing sensitive travels through navigation. Credit cards whose
last four digits match are offered; the card the import was opened from is
pre-selected only if it matches. Warnings (another card, another bank, changed
due day, unverified, unclassified credits) never block. Net spend is purchases
minus refunds, from `utils/statement-spend.ts`, kept apart from the bank totals.

Saving happens only on confirmation. Each attempt checks the server first: the
same PDF on this card is "already saved", the same period asks to replace (one
atomic update guarded by `revision`), and an overlapping period is refused.
Network failures retry after 2, 10 and 30 seconds while the screen stays open,
then offer Try again; permission and database errors are not retried. A
password typed with "Remember in my vault" stays in memory until the statement
is saved, then is stored for that card; if that fails, only the password write
is retried. Imports opened from a card try only that card's saved password, and
card details can forget it.

**History (Phase 5).** Credit card details list the card's saved statements,
newest first, with transaction count and net spend decrypted in memory. A
statement that cannot be decrypted shows as unreadable instead of failing the
list. Opening one shows its spend and every transaction, with screenshots
blocked, and can delete it after confirmation; the card and its saved password
stay. Statement queries are keyed by user and cleared when the vault locks or
the user signs out. Removing a credit card warns that its statements and saved
password are removed with it.

**Categories (Phase 6).** Purchases and refunds get one of seven app categories
(Dining, Shopping, Travel, Fuel, Bills, Entertainment, Other); payments, fees
and adjustments stay uncategorised. The category shown is, in order: the row's
own correction (stored on the row inside the encrypted statement), the
person's remembered choice for the merchant (`merchant_preferences`), merchant
keywords, the bank's printed category, then Other. Keywords and bank wording
live in `utils/category-rules.ts`. A merchant is identified by a stable name
from its description without reference numbers, so a remembered choice applies
on every statement. Tapping a row on a saved statement changes its category;
the review only shows categories.

Parsing is pure and runs on the extracted text in milliseconds. One generic
parser reads every bank: there are no per-bank parsers.

- `parsing/statement-labels.ts` lists the wording banks use for the same facts
  (due date, total due, balance row columns). Supporting a bank that phrases
  a label differently means adding one string there.
- `statement-summary.ts` finds each label and reads its value inline, next to
  it, or below it in the same column.
- `statement-rows.ts` anchors a transaction on every line that starts with a
  date. Other lines join the nearest anchor, so cells wrapped above or below
  the date stay with their row. Column boundaries come from the table heading.
- `parse-statement.ts` combines them, and any unexpected error becomes a
  "failed" result instead of a crash.

Amounts are whole paise and day-first dates are accepted in common formats.
The balance summary is read either as one row of columns or as a list of
labels with values. When the statement prints one, it must balance (opening + debits -
credits = closing = total due) and the rows must add up to its debits and
credits, so a dropped or misread row is caught. Without a balance row the
statement is marked "unverified" and is checked by the person before saving,
and any dated row that cannot be read stops the import instead of being skipped.
The issuer name is for display only. Each row keeps its page and line, and the
raw page text is dropped as soon as parsing finishes.

## 6.6 Analytics

The Analytics tab and its screens calculate everything on the phone from the
saved statements, decrypted in memory while the vault is unlocked. One data
hook (`useAnalyticsData`) loads every statement, resolves categories and
derives each statement's span; each screen's hook only filters and aggregates
with the pure functions in `analytics/utils`.

- **Net spend** is purchases minus merchant refunds. Payments, cashback,
  charges, EMI entries and reversals are excluded, matching the review screen.
- **Months** group transactions by their own date across cards. A card
  screen can also show one statement's exact period.
- **Coverage** is "complete" only when every card's statements cover every day
  of the month. A month without statements is drawn without a bar, not as
  zero, and the change from last month appears only between two complete
  months with spending in the earlier one. Partial months say so.
- **Charts** use a fixed, colour-blind-checked palette (`CHART_SERIES_COLORS`)
  assigned by category, never by rank, always with names and amounts beside
  them. Shares are hidden when refunds make a total zero or negative.
- **Shared spend** lists card purchases the user split and adds up their own
  share after refunds. Card spend always keeps the full amount.
- **Shared spending** covers every Split expense, not only card purchases.
  `split_spending` returns the caller's totals by ledger, month, category and
  currency. The app adds them up, so trends, categories and totals always agree.
- All analytics screens block screenshots; nothing is cached beyond the
  encrypted statement queries, which clear when the vault locks.

## 6.7 Splitting a card purchase

`src/features/split/purchases/` turns purchases from decrypted statements into
expense drafts. Only a short merchant name, amount, date and category reach the
draft. The bank's full text, card and statement stay on the device.

`purchaseSources` gives each purchase a keyed hash of what the bank printed,
using a key derived from the vault key. The same purchase keeps its hash after
another import, and the server cannot read anything from it.
`save_split_purchase` saves the expense and the row in `split_purchase_links`
in one transaction and refuses a purchase that is already shared.
`split_shared_purchases` returns only the caller's own links. The table has no
direct grants.

---

# 7. Data Model

## 7.1 Supabase tables

All tables use Row Level Security. Personal data is scoped to its owner.

### Android preview updates

The EAS `preview` profile targets ARM64 Android phones. During prebuild,
`plugins/with-preview-apk.js` applies `expo-build-properties` to compress native
libraries and the JavaScript bundle, enable R8 and shrink unused resources.
Use the `development` profile for x86 and x86_64 emulators. Packaging changes
require a new APK. Test the signed preview on an ARM64 phone before publishing
its link, including offline startup, vault unlock, camera, NFC and PDF import.

Version 1.1.0 holds the native parts of features whose screens follow over the air:

- `expo-video` for the launch video.
- `expo-sharing` puts Card Wallet in Android's share list for one picture or text. See
  [Sharing into the app](#sharing-into-the-app).

Version 1.2.0 adds the native parts of [new statements from Gmail](../features/analytics-plan.md#phase-9--new-statements-from-gmail):

- `modules/google-access` asks Google for read-only Gmail access and returns a token. It needs no client ID or
  secret: Google recognizes the app by its package name and signing certificate.
- `expo-background-task` and `expo-task-manager` look for new statements while the app is closed.
- `expo-sharing` also accepts one PDF, for a statement shared from another app. See [Sharing into the app](#sharing-into-the-app).

`statements/services/gmail-account.service.ts` connects, checks and disconnects one Gmail account. SecureStore
keeps the address, the day it was connected and the last check, for the signed-in user only. Logout clears it.
It also keeps the found statements that wait for Add or Hide, and the finished ones until the search no longer
reaches them. Analytics shows how many wait on a mail icon, which opens Email statements. Add opens `statements/import` with the email's ID: the PDF is downloaded to the app cache, goes
through the same import as a picked file, and is deleted when that screen closes. Saving takes it off the list.
The import tries every saved PDF password, the chosen card's first.
A check searches only from the day of connecting. The app checks after each unlock and each time it comes back to
the front (`useGmailCheck`), and about once a day while it is closed (`gmail-daily-check.service.ts`). That task
needs no vault: it reads only the saved connection, and its notification never names a bank or card. `index.ts` loads
it before the router, because a background start opens no screen. A failed check stays quiet and runs again on the
next return. When Google wants to ask the person again, the connection is kept and marked, and Analytics and Email
statements offer to reconnect. Connecting, the found statements and disconnecting share one page,
`statements/email.tsx`. It reads only from the phone, so it needs no skeleton. Each phone keeps its own list, so a statement saved on one phone can still be listed on
another. Importing it there reports that it is already saved and takes it off the list.

`src/features/releases/` owns the release query, installation tracking and update UI.
The box on Profile appears after vault unlock and opens the notes in a sheet.

```mermaid
flowchart TD
  A[Unlock Android vault] --> B[Read the latest GitHub release]
  A --> C[Upsert user_app_versions independently on installed builds]
  B --> D{Higher APK version or same version with higher build?}
  D -->|Yes| E[Profile banner]
  D -->|No or offline without a cached result| F[Continue normally]
  E --> G[Release details]
  G -->|Download APK| H[Open trusted URL and confirm in Android]
  G -->|Maybe later| E
```

- `user_app_versions` stores the last reported APK version, build number, optional OTA UUID
  and server timestamp per account and installation. A random per-account UUID lives in
  SecureStore. Reinstalling may leave a stale row. Reports are advisory and never authorize access.
- The release query is scoped by account and refreshes on foreground after five minutes.
  Tracking failures do not block checks. Compare major, minor and patch first. For equal versions,
  show the banner only when the published build exceeds the installed Android build number.
  An unknown installed build cannot trigger a same-version update. OTA IDs never trigger it.
- To publish a version, create a GitHub release in `AmanTrivedi1/card-wallet`:
  1. Tag it `v<version>-<build>`, such as `v1.0.2-6`. The app reads both numbers from the tag.
  2. Write one change per line in the description.
  3. Attach the signed APK, then publish. Drafts and pre-releases are ignored.
- The app reads `releases/latest` from the public GitHub API without a token, so the repository
  must stay public. It accepts only an APK attached to a release of this repository.
- `supabase/migrations/20270107080000_drop_app_releases.sql` removes the old `app_releases` table.
  Apply it only after `user_app_versions` shows that every installation has this update.
- Keep the Android package and signing key unchanged. Increase the app version when changing
  native runtime compatibility. For a compatible rebuild, publish a release with the same version and the new build number. EAS increments the preview build number. Publish compatible JS separately for each
  supported `preview` runtime using its own source and dependencies. Never change just the
  version of a bundle that needs newer native modules. An OTA needs no release.

### Admin area

`split_private.admins` lists who is an admin. A row is added only with SQL by the owner, never by the app. `is_admin`
decides whether Profile shows the row, and hiding it is not the protection: `check_admin` runs inside every admin
function. `read_admin_people` returns 30 people at a time, newest first, with a search by name or email and a filter. It reads
the private view `admin_people`: name, email, app version, last opening, whether notifications are on and whether they are blocked, never cards,
statements or expenses. `read_admin_summary` counts on the server, so the app never downloads everyone.

`send_admin_message` takes an audience, not a list: everyone, people on old versions, or one person. It sends one
request for each 100 phones and keeps the message in `split_private.admin_actions`, whose ID is the request ID, so a
repeated request sends nothing twice. It names no notification channel, because an older app drops a message for a
channel it doesn't have. Expo accepts 600 notifications a second, so many thousands of phones would need a queue.

`manage_admin_person` blocks, unblocks, logs out or deletes one person, and records it in `admin_actions`. It refuses an
admin as the target, so an admin can't lock themselves out.

`public.check_request` runs before every API request ([`db_pre_request`](https://supabase.com/docs/guides/api/securing-your-api)),
because a login token works until it expires. It answers 401 when the session was removed, 451 when the person is
blocked and 418 when the app is paused and the person is not an admin. `lib/supabase.ts` then asks Auth who is logged in, which clears a removed login, and `lib/connection.ts` makes
the app layout show **Access paused** or **Back soon**. It doesn't cover Realtime, whose signals have no content, or the bank lookup.
To switch it off: `alter role authenticator reset pgrst.db_pre_request; notify pgrst, 'reload config';`.

Deleting someone who shared expenses keeps an empty account named "Deleted user", like a soft delete in Supabase Auth.
Removing the row would make the whole group's balance unavailable. `erase_person` empties every table that cascades
from `auth.users`, including ones added later. Anyone else is deleted completely.

`set_app_paused` changes the one row of `split_private.app_state`. Logging in doesn't pass through `check_request`, so an
admin can always log in and open the app again. Without the app, run
`update split_private.app_state set is_paused=false;` in the SQL editor.

`read_admin_history` returns 30 rows of `admin_actions` at a time, newest first. It looks the name up when it is read, so
a deleted person has none. The page can't change or remove a row.

`read_admin_health` only reads: the database size, the last successful run of the hourly jobs
([`cron.job_run_details`](https://github.com/citusdata/pg_cron)), failed notifications of the last 6 hours and people on
old versions. The app adds how long the answer took. `utils/health.ts` holds every limit and decides what is a problem.
Crashes on phones are not reported anywhere.

Feature switches and an oldest allowed version were left out on purpose while there are only a few users.

### `profiles`

| Column                  | Type        | Purpose                                           |
| ----------------------- | ----------- | ------------------------------------------------- |
| id                      | UUID        | References `auth.users.id`                        |
| full_name               | text        | Display name                                      |
| reminder_days_before    | integer     | Default reminder offset for new cards (default 2) |
| created_at / updated_at | timestamptz | Timestamps                                        |

A name changes in one place: the app calls [`auth.updateUser`](https://supabase.com/docs/reference/javascript/auth-updateuser).
The trigger `on_auth_user_renamed` then runs `rename_person`, which changes the profile and the copies Split keeps in
`split_members`, `split_activity` and `split_comments`. Deleting a person uses the same function.

### `vaults` (one row per user)

| Column                           | Type        | Purpose                                                    |
| -------------------------------- | ----------- | ---------------------------------------------------------- |
| user_id                          | UUID        | Owner, primary key                                         |
| kdf                              | text        | Passphrase key derivation version, currently `argon2id-v1` |
| kdf_params                       | jsonb       | Salt and cost parameters (salt is random per user)         |
| wrapped_vault_key                | text        | The vault key encrypted with the passphrase-derived key    |
| wrapped_vault_key_nonce          | text        | Nonce for the above                                        |
| recovery_wrapped_vault_key       | text        | Vault key encrypted with the recovery-derived key          |
| recovery_wrapped_vault_key_nonce | text        | Nonce for the above                                        |
| key_version                      | integer     | Vault key version, for rotation                            |
| created_at / updated_at          | timestamptz | Timestamps                                                 |

The passphrase, recovery key and plaintext vault key are **never** sent to Supabase.

### `payment_cards`

| Column                  | Type        | Encrypted? | Purpose                                            |
| ----------------------- | ----------- | ---------- | -------------------------------------------------- |
| id                      | UUID        | —          | Record ID                                          |
| user_id                 | UUID        | —          | Owner                                              |
| card_type               | text        | No         | `credit` or `debit`                                |
| issuer_name             | text        | No         | Bank, e.g. "Aurum Bank"                            |
| card_name               | text        | No         | Product or nickname, e.g. "Platinum"               |
| network                 | text        | No         | `visa`, `mastercard`, `rupay`, `amex`, `other`     |
| last_four               | text        | No         | Last 4 digits, for the masked list                 |
| design                  | text        | No         | Chosen card picture, e.g. `axis/rewards`, or empty |
| due_day                 | smallint    | No         | Payment due day of month (1–31), credit cards only |
| reminder_enabled        | boolean     | No         | Due-date reminder on/off                           |
| reminder_days_before    | smallint    | No         | Days before the due date                           |
| paid_due_date           | date        | No         | Due date of the last bill marked as paid           |
| encrypted_payload       | text        | **Yes**    | Card number, CVV, expiry month/year, name on card  |
| payload_nonce           | text        | —          | Unique nonce for this payload                      |
| key_version             | integer     | —          | Vault key version used                             |
| schema_version          | integer     | —          | Payload format version                             |
| created_at / updated_at | timestamptz | —          | Timestamps                                         |

Unencrypted columns hold only what the list, bill and reminder screens need without unlocking the vault. Never put the full card number, CVV or expiry in an unencrypted column.

### `bin_cache`

| Column      | Type        | Purpose                                   |
| ----------- | ----------- | ----------------------------------------- |
| bin         | text        | First 6–8 digits, primary key             |
| issuer_name | text        | Bank name returned by the lookup          |
| card_type   | text        | `credit` / `debit` (nullable)             |
| card_level  | text        | e.g. "Platinum" (nullable)                |
| network     | text        | Network returned by the lookup (nullable) |
| country     | text        | Issuing country code (nullable)           |
| fetched_at  | timestamptz | When the lookup was made                  |

Readable by signed-in users, written only by the `bin-lookup` Edge Function. A BIN identifies a bank, not a person or card.

### `statements`

| Column                                | Type    | Purpose                                                         |
| ------------------------------------- | ------- | --------------------------------------------------------------- |
| id, user_id, card_id                  | uuid    | Owner and card; `(user_id, card_id)` references `payment_cards` |
| period_start, period_end              | date    | Statement period (start is null when the PDF prints none)       |
| statement_date, due_date              | date    | Readable dates for history and reminders                        |
| fingerprint                           | text    | HMAC of the PDF under a key derived from the vault key          |
| encrypted_payload, payload_nonce      | text    | AES-256-GCM: totals, balance row, verification, transactions    |
| key_version, schema_version, revision | integer | Encryption versions; revision guards replacements               |

Unique per `(user_id, fingerprint)` and `(card_id, period_end)`. Removing a card
removes its statements. RLS limits every operation to the owner.

### `merchant_preferences`

One row per user holding the categories they chose to remember per merchant,
encrypted in `encrypted_payload` so merchant names are never readable. Writes
are guarded by `revision`; RLS limits every operation to the owner.

### `card_statement_settings`

One row per card with the statement password the person chose to remember,
encrypted in `encrypted_payload`. Same ownership reference, cascade and RLS as
`statements`.

### Card preview and editing

The wallet, details and live preview share `NetworkMark`. It renders one of nine
local SVGs from `src/features/cards/assets/network-logos.json`. Unknown networks
leave the logo area empty. No network request is needed for the artwork. The logo is beside the bank name,
or at the bottom right of a lying card's picture. The pictures themselves have none, because the same
card can be issued by more than one network.

Authentication, vault and card forms pass their primary action to `FormScreen`.
It keeps that button above the keyboard while secondary actions scroll with the fields.
Add and Edit share `CardFormScreen`, which adds the encryption hint and save errors.
The keyboard and footer reduce the space available to the scroll view. On focus
or when that space shrinks, the form scrolls obscured inputs into view. The bill
date and reminder controls remain in the scrollable section.

### BIN lookup (Edge Function `bin-lookup`)

1. While typing, the app detects the network and validates the number offline.
2. After 500 ms with a stable prefix, the app uses a cached result or calls `bin-lookup` with the first six or eight digits.
3. The function requires a signed-in user, checks `bin_cache`, and otherwise calls binlist.net, up to 30 times an hour per user and running instance. No key is required; a future paid provider key belongs in a Supabase secret, never in the app.
4. The form suggests the bank, card name and type without overwriting saved values or manual edits. A missed lookup retries once after a minute while the prefix remains active.

The lookup excludes the full card number. Only the Edge Function contacts the external provider.

## 7.2 Sensitive data policy

| Data                                             | Policy                                                                |
| ------------------------------------------------ | --------------------------------------------------------------------- |
| Full card number, CVV, expiry, name on card      | Stored **only** inside `encrypted_payload`, encrypted on the device   |
| Last 4 digits, network, bank, card name, due day | Readable metadata used for lists and reminders                        |
| Raw NFC responses                                | Parsed in memory for supported fields and excluded from saved records |
| Card PIN, OTP, net-banking passwords             | Excluded from the card form and saved records                         |

The card list cache retains encrypted payloads. Copying a field also places its
plaintext on the system clipboard until it is replaced or cleared (§6.3).

## 7.3 Database security

- Enable Row Level Security on every user-owned table.
- Restrict select, insert, update, and delete operations to the authenticated owner.
- Use `auth.uid() = user_id` (or `= id` for `profiles`) as the ownership basis.
- Never ship a Supabase service-role key in the application.
- Use migrations for database changes.
- Use separate development and production Supabase projects where practical.

---

# 8. Security Architecture — Critical

Security is a release requirement, not a future enhancement.

The app encrypts card secrets on the device. Supabase receives encrypted
payloads, readable metadata and wrapped vault keys. The diagram describes the
implementation. Storing card numbers and CVVs warrants independent security
and compliance review.

## 8.1 Key model (vault passphrase)

Two independent keys wrap the same random 256-bit vault key. Each wrap
and each card encryption uses AES-256-GCM with a fresh nonce.

```mermaid
flowchart TD
    Pass["Vault passphrase and random salt"] --> Argon["Argon2id"]
    Recovery["Random recovery key"] --> HKDF["HKDF-SHA256"]
    Argon --> WrapP["Wrap vault key with passphrase-derived key"]
    HKDF --> WrapR["Wrap vault key with recovery-derived key"]
    Key["Random vault key"] --> WrapP
    Key --> WrapR
    WrapP --> Vault[("vaults: wrapped keys, nonces and KDF parameters")]
    WrapR --> Vault
    Key --> Encrypt["Encrypt card secrets"]
    Payload["Number, CVV, expiry and name"] --> Encrypt
    Encrypt --> Cards[("payment_cards: encrypted payload and nonce")]
    Key -->|Optional| Bio["Biometric-protected copy in SecureStore"]
```

1. **Setup.** After the user confirms saving the recovery key, the app
   writes both wrapped copies and keeps the active vault key in memory.
2. **Passphrase unlock.** The app derives the wrapping key from the stored
   salt and cost parameters and unwraps the vault key locally. This also
   works on a new device.
3. **Biometric unlock.** When the device supports it and a protected copy
   exists, SecureStore authenticates the user before releasing that copy.
4. **Forgotten passphrase.** The recovery key unwraps the same vault key.
   The app generates a new salt and replaces only the passphrase wrap and
   KDF parameters. The recovery key and existing card payloads remain valid.

## 8.2 Security requirements

1. Encrypt card secrets before saving a card row. BIN lookup sends only a prefix (§7.1).
2. Use authenticated encryption (AES-256-GCM) from a maintained, reviewed library. Never implement cryptography yourself.
3. Generate a fresh random nonce for every encryption.
4. Never send the passphrase, recovery key or plaintext vault key to Supabase, and never derive the vault key from the Supabase login password or session.
5. A successful Supabase login does not unlock the vault.
6. Mask card details by default; reveal and copy require an unlocked vault (biometric or passphrase).
7. Request 30-second expiry for copied secrets and preserve replacement text (§6.3).
8. Request screen capture protection on sensitive forms and card details (§6.3).
9. Lock on manual request or return after more than five minutes in the background. Clear the active key and query cache on lock or sign-out.
10. Keep card data out of logs, analytics and crash reports.
11. Use synthetic card numbers in tests and screenshots, never real ones.
12. Threat-model rooted devices, backups, lost devices and account takeover before release.

## 8.3 Local storage rules

| Item                           | Where                                                                       |
| ------------------------------ | --------------------------------------------------------------------------- |
| Supabase session               | Expo SecureStore (chunked adapter)                                          |
| Vault key (after unlock)       | In memory, with an optional biometric-protected SecureStore copy            |
| Vault passphrase, recovery key | Never stored                                                                |
| Card list                      | In-memory TanStack Query cache with encrypted secrets and readable metadata |
| Decrypted card data            | Memory only, while the vault is unlocked                                    |

Native crypto, biometrics and screen protection need an **Expo development build**; Expo Go is no longer sufficient once the vault is implemented.

---

# 9. Technology Responsibilities

| Concern                | Technology / approach                                                             |
| ---------------------- | --------------------------------------------------------------------------------- |
| Android application    | React Native + Expo                                                               |
| Language               | TypeScript                                                                        |
| Navigation             | Expo Router                                                                       |
| UI primitives          | Own `components/ui` (React Native Reusables-compatible)                           |
| Styling                | NativeWind                                                                        |
| Icons                  | lucide-react-native                                                               |
| Forms                  | React Hook Form + Zod                                                             |
| Backend client         | `@supabase/supabase-js`                                                           |
| Authentication         | Supabase Auth                                                                     |
| Remote data            | Supabase PostgreSQL + RLS                                                         |
| Server state           | TanStack Query (cards, bills)                                                     |
| Global client state    | React Context (auth, vault lock state)                                            |
| Encryption / KDF       | `react-native-quick-crypto` (AES-256-GCM, Argon2id, HKDF-SHA256)                  |
| Key protection         | Expo SecureStore (Android Keystore) with biometric access                         |
| Biometrics             | Expo SecureStore `requireAuthentication` (no extra library needed)                |
| Copy to clipboard      | `expo-clipboard` through `src/lib/clipboard.ts` (30 s cleanup, see §6.3)          |
| Screenshot protection  | `expo-screen-capture`, off in development builds                                  |
| Card number validation | `card-validator` (Luhn, network detection, expiry; custom RuPay rules if missing) |
| Bank detection         | Supabase Edge Function `bin-lookup` + `bin_cache` table                           |
| Database schema        | Supabase CLI migrations in `supabase/migrations/`                                 |
| Due-date reminders     | `expo-notifications` (local notifications)                                        |
| Camera / OCR           | Expo Camera + ML Kit (later)                                                      |
| NFC                    | Android `react-native-nfc-manager` and EMV reader in `features/cards/nfc/`        |
| Tests                  | Jest (`jest-expo`)                                                                |

Add each dependency only when its feature is implemented.

---

# 10. Navigation and Screen Inventory

| Route                                                           | Design | Purpose                                              |
| --------------------------------------------------------------- | ------ | ---------------------------------------------------- |
| `(auth)/intro`, `welcome`, `login`, `signup`, `forgot-password` | 01–04  | Authentication (done)                                |
| `(app)/vault/setup`                                             | —      | Create vault passphrase + show recovery key          |
| `(app)/vault/unlock`                                            | —      | Unlock with biometrics or passphrase                 |
| `(app)/vault/recover`                                           | —      | Forgot passphrase: recovery key, then new passphrase |
| `(app)/home`                                                    | 06, 07 | Wallet home: empty state or card stack               |
| `(app)/cards/add`                                               | 08     | Add card                                             |
| `(app)/cards/saved`                                             | 09     | Card saved confirmation                              |
| `(app)/cards/[cardId]`                                          | 10     | Card details: reveal, copy, remove                   |
| `(app)/cards/edit/[cardId]`                                     | 10     | Edit card                                            |
| `(app)/bills`                                                   | 11     | Upcoming due dates                                   |
| `(app)/profile`                                                 | 12, 13 | Profile, appearance, settings, log out               |

The designs have no vault setup/unlock screens yet; build them in the same visual style.

Keep route components thin. Place screen behavior in feature hooks.

---

# 11. Error Handling and UX States

Every asynchronous screen or action should handle the appropriate states:

- Loading.
- Empty.
- Validation.
- Recoverable error.
- Permission denied.
- Offline.
- Sync pending.
- Authentication failure.
- Biometric unavailable, cancelled, or failed.

Follow the visual treatment of the supplied design where a state is represented.

Do not display raw SQL errors, backend stack traces, secrets, or sensitive card information.

Convert technical failures into safe, understandable messages.

Never claim that a card has synchronized if the operation failed.

---

# 12. Testing Strategy

## Unit tests

- Card input validation.
- Card number masking.
- Encryption integration and decryption behavior.
- Tamper detection.
- Key version and payload version handling.
- OCR parsing.
- Use-case behavior.
- Error mapping.

Use synthetic test card numbers only.

Never use real payment-card information in fixtures, screenshots, logs, or automated test recordings.

## Component tests (none yet, no component test library is installed)

- Login and registration validation.
- Form inputs.
- Add-card form.
- Masked and revealed card states.
- Empty wallet.
- Loading and error states.
- Dialogs and confirmation states.

## Integration tests

- Supabase authentication.
- RLS isolation between users.
- Encrypted record create/read/update/delete.
- Offline changes and synchronization.
- Vault lock, unlock, and recovery.

## Device tests

- Camera permissions.
- OCR review and confirmation.
- NFC unavailable or unsupported cases.
- Biometric unavailable, cancelled, and failed cases.
- APK installation and upgrade on a physical Android device.

---

# 13. Build and Distribution

- Develop using Expo and an Android emulator or physical device.
- Use an Expo development build for native modules.
- Produce the Android APK with EAS Build. Local Windows builds are not supported.
- Share the APK privately.
- Keep signing credentials secure.
- Use the same signing identity for subsequent application updates.
- Document the manual update process.

No Play Store publication is currently planned.

---

# 14. Environment Configuration

Use environment variables for public Supabase configuration:

```env
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

These values are visible in the client bundle and must be treated as public.

Never put the following in `EXPO_PUBLIC_*` variables:

- Supabase service-role key.
- Database passwords.
- Private API secrets.
- Encryption keys.
- Recovery secrets.

Keep `.env` out of Git. Commit only `.env.example` with empty placeholders.

---

# 15. Implementation Phases

## Phase 0 — Project Foundation

- Inspect the existing Expo starter project.
- Preserve working Expo configuration.
- Remove unnecessary starter boilerplate without deleting required files.
- Confirm TypeScript and project conventions.
- Verify Android emulator execution.
- Add NativeWind and React Native Reusables using compatible setup instructions.
- Avoid installing future-feature dependencies prematurely.

## Phase 1 — Design Analysis and UI Foundation

This phase must begin by inspecting `docs/design/`.

- Inspect every supplied PNG and HTML design file.
- Build the screen inventory.
- Extract the actual design tokens.
- Identify common components.
- Create the theme foundation.
- Implement the shared application shell.
- Implement screens using mock data.
- Compare implemented screens against the PNG references.
- Refine the UI until the visual differences are minimized.

Do not connect Supabase or real card data during the initial static UI implementation.

## Phase 2 — Authentication (done, except profiles)

- ✅ Custom login, registration, logout and password recovery.
- ✅ Secure session persistence and restoration.
- ⏳ Add the RLS-protected `profiles` table.

## Phase 3 — Vault Security Foundation

Stages 0–2 of §15.1. No card data is stored until this phase is complete.

## Phase 4 — Card Management

Stages 3–8 of §15.1.

## Phase 5 — Device Capabilities

- Add camera capture.
- Add OCR as a suggestion-only flow.
- Android NFC autofill is available on Add Card (§6.2).
- Due-date reminder notifications.
- Test on physical Android devices.

## Phase 6 — Private APK Release

- Configure EAS or local release builds.
- Secure signing credentials.
- Test fresh installation and upgrades.
- Test vault recovery.
- Complete security review.
- Share the APK privately.

## 15.1 Vault and cards — build stages

Build one stage at a time. Each stage is small, finished, tested and merged
before the next begins. Do not start work from a later stage early.

| Stage                               | Goal                                                                                                                                                 | Main files                                                                                                                             | Done when                                                                            |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| **0. Foundation** ✅                | Commit pending work; add `profiles` (migration + RLS); set `android.package`; switch to a development build; add the TanStack Query provider         | `supabase/migrations/`, `app.json`, `lib/query-client.ts`, `providers/app-providers.tsx`                                               | App runs as a dev build on the emulator; a profile row exists per user               |
| **1. Vault crypto core** (no UI) ✅ | Add the crypto library; implement and test encrypt/decrypt and key wrapping; `vaults` table                                                          | `features/vault/security/vault-crypto.ts`, `vault.types.ts`, `vault.service.ts`, migration                                             | Unit tests prove round-trips, wrong-key failure and tamper detection                 |
| **2. Vault setup and unlock** ✅    | Passphrase setup, recovery key, biometric + passphrase unlock, auto-lock; signed-in users without an unlocked vault are sent to setup/unlock         | `features/vault/providers`, `hooks`, `components`, `app/(app)/vault/*`                                                                 | Set up, lock, unlock with fingerprint, unlock on a fresh install with the passphrase |
| **3. Cards data layer** (no UI) ✅  | `payment_cards` table; types, schemas (Luhn, expiry, CVV), utils (network, formatting, masking, next due date); service with encryption; query hooks | `features/cards/cards.*.ts`, `hooks/use-cards.ts`, migration                                                                           | Unit tests cover validation, utils and the encrypt-on-save path                      |
| **4. BIN lookup** ✅                | Edge Function, `bin_cache`, `use-bin-lookup` hook                                                                                                    | `supabase/functions/bin-lookup/`, migration, `features/cards/services/bin-lookup.service.ts`, `features/cards/hooks/use-bin-lookup.ts` | BIN metadata lookup is cached; failures fall back to manual entry                    |
| **5. Add card** ✅                  | Add-card screen (design 08) with live card preview, formatting, network mark, pre-fill; "Card saved" (09)                                            | `app/(app)/cards/add.tsx`, `saved.tsx`, `features/cards/components/card-preview.tsx`, `hooks/use-add-card-form.ts`                     | A card is saved encrypted and shows on the saved screen                              |
| **6. Home** ✅                      | Empty state (06) and scrolling card list                                                                                                             | `app/(app)/home.tsx`, `features/cards/components/card-list-item.tsx`                                                                   | Saved cards list masked; empty state for new users                                   |
| **7. Card details** ✅              | Reveal, copy with 30 s clipboard clear, screenshot blocking, edit, remove with confirmation (10)                                                     | `app/(app)/cards/[cardId]/*`                                                                                                           | Copy works and clears; edit and remove update the list                               |
| **8. Bills** ✅                     | Upcoming due dates for credit cards (11)                                                                                                             | `app/(app)/bills.tsx`, `features/cards/components/bill-*`                                                                              | Cards sorted by next due date                                                        |

Bill reminder notifications are done (see §18). Camera/OCR and biometric polish follow in Phase 5.

### Rules for every stage

1. Work on `main`. The project owner commits.
2. Follow §5.2 and §5.3: put files exactly where §5.3 says; create them only in the stage that needs them.
3. Database changes go through a migration in `supabase/migrations/`, never by hand in the dashboard only.
4. Pass `npm run lint`, `npm run typecheck`, `npm test` and `npm run format:check`.
5. Check the screens on the Android emulator against the design PNGs.
6. Update this document if the stage changed a decision, a table or the structure.
7. Use synthetic card numbers only (e.g. Visa test number `4111 1111 1111 1111`).

---

# 16. Rules for Coding Agents

[AGENTS.md](../../AGENTS.md) holds the mandatory rules and lists the skill to
load for each kind of work. This document describes the design of the app, not
how agents should work.

---

# 17. Open Decisions Before Production

Resolved: full card number and CVV are stored (end-to-end encrypted), vault passphrase key model, due-date reminders, credit and debit cards.

Still open:

- Final supported Android minimum version.
- Whether to make the five-minute background timeout configurable.
- Whether to also store the statement date for credit cards.
- Whether to replace binlist.net for BIN lookups.
- Offline support and sync conflict policy.
- Account deletion policy (delete vault and cards).
- Camera/OCR feasibility and broader NFC card compatibility.
- Independent security review before any wider distribution.
- Final release and signing strategy.

---

# 18. Immediate Next Step

**Stage 6 — Home** is done: greeting with the user's first name and initials,
"Cards saved" and "Next bill" tiles, the upcoming-bill banner, a vertical
list of full cards (name and expiry decrypted in memory for display; number
masked). Copying is on Card details only, one tap away.
The empty state offers "Add a card".

All card art goes through one `CardFace` component (Home, Add card preview,
later card details). `CardFrame` gives it the shape of a real card, 85.60 × 53.98 mm. When the person
has chosen their card in "Which card is it?", it shows that picture: a lying card has the
details printed on it, a standing one has them beside it. Without a picture, while it loads or
when it cannot load, it is the plain card. The pictures are in the private `card-pictures`
bucket, which signed-in people can only read, and `card-designs.constants.ts` lists them. To add
one, upload `<bank>/<card>.webp` (1131 px wide, or high when it stands) and a small copy in
`<bank>/small/`, then add its line to the list. BIN-lookup bank names are
tidied ("SBI CARDS AND PAYMENT SERVICES LIMITED" → "SBI Card") and stay editable.

**Stage 7 — Card details** is done: tapping a card opens its details. Number
and CVV are revealed on demand and hide again after 30 s or when the app
leaves the foreground; number, CVV and expiry have copy buttons (30 s
clipboard clear). Edit reuses the Add card form (`use-card-form` +
`CardForm`), filled from the decrypted card, and adds reminder choices
(Off / 1 / 2 / 3 / 5 days before). Remove asks for confirmation. Screenshots
are blocked (`expo-screen-capture`) on card details and the add/edit form.
`expo-screen-capture` and `expo-notifications` were installed together, so a
single new EAS dev build covers this stage and reminders.

**Bill reminders** are done (local notifications, `expo-notifications`):

- `planBillReminders` (`bill-reminders.ts`) plans the next 3 reminders per
  credit card with a bill day and the reminder on, at 10:00, N days before the
  due date (handles bills on the 1st and day 31 in short months).
- `useBillReminderSync` (mounted in `(app)/_layout.tsx`) replaces the phone's
  scheduled reminders whenever the card list loads or changes (app open, add,
  edit, remove) and when the local date changes while unlocked. On resume,
  the app checks for a missed date change. A scheduling error triggers one
  retry after 30 seconds. `lib/notifications.ts` runs schedule changes one at a time and
  skips unchanged lists.
- Notification permission is asked when the first reminder needs scheduling;
  after a final "Don't allow" it is never asked again.
- Sign-out and account changes request cancellation of pending reminders.
- Alerts show Card Wallet and due timing. They contain no issuer, card name,
  last four digits or card ID. Startup replaces identifying reminders with private ones at the same time
  when the original date is available. Other reminders wait for the next successful
  sync after unlock. Scheduling failures leave the previous alerts in place.

**Stage 8 — Bills** is done: bottom tabs (Cards · Bills · Profile) with a
custom floating `TabBar`; the Bills tab (design 11) shows upcoming credit-card bills soonest first (tap to
open the card) and a note on when reminders go out. A simple Profile tab
(design 12, trimmed) shows name, email, Lock vault now, auto-lock time and Log
out with confirmation. `useUserIdentity` (auth)
provides name, initials and email to Home and Profile.

Polish after Stage 8: the intro screen (design 01, `(auth)/intro`, named
"card wallet.") is the first screen signed-out users see. `LaunchVideo` plays `launch-video.mp4` from the
public `launch-video` bucket over it, muted and in a loop, so the video is in neither the APK nor an
update. The still screen covers the video until its first picture is ready, and stays when it can't play.
It tries again every five seconds while that screen is open.
The phone keeps a copy for each address, so a changed video needs a new file name and an update. "Get started"
leads to Welcome; Log out opens the slide-up sheet from design 13
(`ConfirmSheet`, built on `BottomSheet`); Remove card uses the same
`ConfirmSheet`. Use `ConfirmSheet` for every final or destructive confirmation
instead of a native alert. The design's 7-day strip was left out on purpose: with a handful of cards,
the soonest-first list is clearer than a day filter.

Left from design 12 for later: Edit profile, biometric toggle, auto-lock
choice, change password, help & privacy.

Next: a **preview APK** (standalone, small, shareable) and **EAS Update** for
shipping changes to installed apps.
