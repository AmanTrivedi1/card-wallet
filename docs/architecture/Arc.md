# Card Wallet — Mobile App Architecture & Low-Level Design

**Document status:** Project architecture and implementation baseline  
**Platform:** Android first  
**Project:** `card-wallet`  
**Audience:** Project owner, GitHub Copilot, and future contributors

---

# 1. Project Overview

Card Wallet is a private Android application that allows users to securely save, organize, and view their own payment-card information in one place.

The application is intended for private APK distribution. Publishing on the Google Play Store is not currently planned.

The application will provide:

- User registration and login.
- A personal wallet containing saved cards.
- Manual card entry.
- Camera-based card scanning with OCR assistance.
- Experimental NFC-based card reading, depending on hardware and issuer support.
- Card details with masked and protected reveal states.
- One-tap copy of the card number, expiry and CVV (protected by biometrics).
- Due-date reminders for credit cards.
- A premium dark-only user interface.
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
| Visual theme        | Dark-only                             |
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
4. Use React Native Reusables for reusable UI primitives.
5. Use Expo Router for navigation.
6. Keep the application dark-only. Do not introduce light mode.
7. Follow the supplied screen designs instead of inventing a different visual direction.
8. Implement the application incrementally. Do not create unnecessary abstractions or install every proposed dependency immediately.

## 2.2 Card feature decisions

| Area            | Decision                                                                                                                                                                                     |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Card types      | Credit and debit cards. Code name `PaymentCard`, table `payment_cards`, feature folder `src/features/cards/`                                                                                 |
| Sensitive data  | Full card number, CVV, expiry and name on card are stored, **end-to-end encrypted** on the device before upload                                                                              |
| Key model       | **Vault passphrase** (Bitwarden-style): the user sets a vault passphrase; it unlocks a random vault key; fingerprint/face unlocks day to day; a one-time recovery key is offered as a backup |
| Lost passphrase | Card data cannot be recovered by anyone (zero-knowledge). The recovery key is the only backup                                                                                                |
| Reminders       | Credit cards only, on the **payment due date** (N days before, default 2)                                                                                                                    |
| Copy            | Copying the number, expiry or CVV requires an unlocked vault; the clipboard is cleared after 30 seconds                                                                                      |
| Never stored    | Card PIN, OTP, magnetic-stripe/track data, net-banking passwords                                                                                                                             |

---

# 3. Design Reference — Mandatory Instructions for Copilot

This section is especially important.

The application already contains visual designs for its screens. These designs are available locally in the following directory:

**Design directory:**

`C:\personal\card-wallet\docs\design`

The directory contains:

- PNG images representing the designed application screens.
- HTML files representing the designed screens and their layout.
- Potentially additional design assets used by those screens.

These files are the primary design references for the application.

## 3.1 Design source of truth

Before implementing any screen, Copilot must inspect the contents of:

`docs/design/`

Copilot must:

1. List all files and subdirectories inside the design directory.
2. Identify every PNG screenshot.
3. Identify every HTML file.
4. Open and inspect every relevant PNG image.
5. Read the HTML source and inspect its rendered structure where possible.
6. Identify which design files correspond to which application screens.
7. Understand the common visual language shared across the screens.
8. Identify reusable components and repeated patterns.
9. Extract the visual design system before implementing multiple screens.

Do not assume that the directory contains only one screen or that filenames accurately describe every screen. Inspect the actual files.

Do not skip screens because they appear similar.

If an HTML file references additional local images, fonts, icons, stylesheets, or assets, inspect those dependencies as well.

## 3.2 How to interpret PNG and HTML references

Use the files together:

**PNG designs**

Treat PNG images as the visual reference for:

- Overall screen appearance.
- Layout and positioning.
- Spacing and proportions.
- Typography hierarchy.
- Colors and gradients.
- Card appearance.
- Borders and corner radii.
- Shadows and visual depth.
- Icons and illustrations.
- Alignment and visual balance.

**HTML designs**

Use HTML files to understand:

- Layout hierarchy.
- Component structure.
- Text content.
- CSS styling and design tokens.
- Spacing and sizing.
- Font definitions.
- Responsive behavior where applicable.
- Interactive elements and their intended states.
- Repeated components and patterns.

HTML is a design reference, not code to copy directly into the React Native application.

Do not embed HTML inside a WebView to reproduce the application screens. Rebuild the designs using native React Native components.

If the HTML appearance and PNG screenshot appear different, investigate the difference. Do not silently choose a different design. Use the approved visual screenshot as the visual target and the HTML as supporting implementation information. Flag unresolved conflicts for the project owner.

## 3.3 Design fidelity rules

The goal is to reproduce the supplied designs as closely as reasonably possible in React Native.

Follow these rules:

- Do not redesign the screens.
- Do not replace the design with a generic fintech template.
- Do not use default React Native styling when a design reference exists.
- Do not introduce random colors, gradients, shadows, borders, or radii.
- Do not change typography without a reason.
- Do not change component sizes or spacing simply because another layout is easier to implement.
- Do not remove design elements that appear in the reference.
- Do not add unnecessary visual elements that are absent from the reference.
- Do not use a different design system for different screens.
- Do not create a new visual style independently for each feature.

Small adjustments may be necessary because web HTML and React Native have different rendering behavior. Any adjustments must preserve the original visual intent.

## 3.4 Design system extraction

Before building the complete screens, inspect the references and create a consistent design system.

Extract and document:

### Colors

Identify:

- Main application background.
- Secondary background surfaces.
- Card backgrounds.
- Primary text.
- Secondary text.
- Muted text.
- Accent colors.
- Borders and dividers.
- Input backgrounds.
- Button backgrounds.
- Error and success colors.
- Gradients, if present.

Do not invent final color values before inspecting the references.

### Typography

Identify:

- Font families.
- Font weights.
- Main screen headings.
- Section headings.
- Body text.
- Secondary labels.
- Button text.
- Small metadata text.
- Line heights.
- Letter spacing.

Inspect local font files and HTML font declarations if available.

### Spacing

Identify the spacing scale used throughout the designs.

Look for repeated values for:

- Screen horizontal padding.
- Vertical section spacing.
- Component gaps.
- Input padding.
- Button padding.
- Card internal spacing.
- Header spacing.

### Shape and elevation

Identify:

- Card corner radii.
- Input corner radii.
- Button corner radii.
- Border widths.
- Shadow styles.
- Surface layering.
- Dividers.
- Any glass, blur, gradient, or translucent treatments.

### Icons and assets

Identify:

- Icon library or icon style.
- Icon sizes.
- Stroke thickness.
- Icon colors.
- Local image assets.
- Logos and illustrations.

Prefer existing project assets when available. Do not replace a provided asset with a random internet image or emoji.

## 3.5 Design tokens

After inspecting the references, create centralized design tokens.

Suggested organization:

```text
src/theme/
├── colors.ts
├── spacing.ts
├── typography.ts
├── radii.ts
├── shadows.ts
└── index.ts
```

This is a proposed organization. Adapt it to the existing project structure if appropriate.

All shared UI components should consume these tokens rather than defining unrelated values independently.

Use one dark theme only.

Do not create placeholder tokens and treat them as final without checking the actual designs.

## 3.6 Reusable component identification

While inspecting the screens, identify repeated visual elements.

Potential shared components include:

- Application header.
- Screen title.
- Primary button.
- Secondary button.
- Text input.
- Password input.
- Card preview.
- Saved card item.
- Section heading.
- Icon button.
- Bottom navigation.
- Empty state.
- Confirmation dialog.
- Loading indicator.
- Form field with label and validation.

These are examples, not an instruction to create every component.

Only extract components when there is a genuine reuse opportunity.

Keep component APIs simple and consistent.

## 3.7 Screen-by-screen design mapping

Create a design inventory before implementing screens.

Use a table similar to this:

| Design file              | Application screen   | Reusable components                | Status      |
| ------------------------ | -------------------- | ---------------------------------- | ----------- |
| Identified PNG/HTML file | Corresponding screen | Components found during inspection | Not started |

Fill this inventory using the actual files found in `docs/design`.

Do not invent filenames or assume which screens exist.

If a screen has multiple visual states, record those states separately.

Examples include:

- Default state.
- Focused input.
- Validation error.
- Loading.
- Empty wallet.
- Saved cards.
- Masked card.
- Revealed card.
- Dialog or bottom sheet.
- Permission denied.

Only include states supported by the supplied design or approved product behavior.

## 3.8 Required design implementation sequence

For the initial UI milestone, follow this order:

1. Inspect all design files.
2. Create the screen inventory.
3. Extract colors, typography, spacing, radii, and other visual tokens.
4. Identify reusable UI components.
5. Implement the common application shell.
6. Implement shared components.
7. Implement screens individually.
8. Compare each implemented screen against its PNG reference.
9. Correct visual differences.
10. Verify layouts on the Android emulator.

Do not connect real backend data while the initial visual implementation is being established. Use safe mock data where required.

---

# 4. High-Level Architecture

```mermaid
flowchart TD
    U[User] --> UI[React Native UI]
    UI --> NAV[Expo Router]
    NAV --> FEAT[Feature modules]
    FEAT --> DOM[Domain and use cases]
    DOM --> REPO[Repository layer]
    REPO --> DATA[Data services]

    DATA --> AUTH[Supabase Auth]
    DATA --> DB[Supabase database]
    DATA --> LOCAL[Encrypted local cache]

    DOM --> SEC[Vault encryption service]
    SEC --> KS[Android Keystore-backed key protection]

    DB --> CLOUD[(Supabase PostgreSQL)]
    CLOUD --> CIPH[Encrypted card records only]

    UI --> NAT[Native device capabilities]
    NAT --> CAM[Camera and OCR]
    NAT --> NFC[NFC reader]
    NAT --> BIO[Biometric authentication]
```

## 4.1 Architectural principles

1. **Feature-first organization:** Keep code for each feature together.
2. **Separation of concerns:** Screens render UI; hooks manage screen behavior; use cases enforce business rules; repositories handle data access.
3. **Security by design:** Sensitive card information must never be stored as plaintext in remote or ordinary local persistence.
4. **Explicit native boundaries:** Camera, NFC, biometrics, and secure key storage belong behind dedicated service adapters.
5. **Testable business logic:** Validation, masking, encryption integration, and repository behavior should be testable independently.
6. **Small initial implementation:** Add only what the current milestone needs.
7. **Design consistency:** All screens must use the same extracted design system.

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
│   │   │   ├── _layout.tsx           # Cards · Bills · Profile
│   │   │   ├── home.tsx              # Cards: greeting, stats, card list or empty state
│   │   │   ├── bills.tsx             # Bill dates: upcoming bills, reminder note
│   │   │   └── profile.tsx           # Name, email, lock vault, auto-lock, log out
│   │   └── cards/
│   │       ├── add.tsx               # Add a card and live preview
│   │       ├── saved.tsx             # Saved-card confirmation
│   │       ├── [cardId].tsx          # Card details: reveal, copy, edit, remove
│   │       └── edit/[cardId].tsx     # Edit card (same form as Add card)
│   ├── (auth)/                       # Signed-out screens (guarded)
│   ├── _layout.tsx                   # Fonts, splash, providers, route guards
│   ├── callback.tsx                  # Email link landing (unguarded)
│   ├── index.tsx                     # Startup redirect
│   └── reset-password.tsx            # Password recovery (unguarded)
├── components/
│   └── ui/                           # Generic UI, no feature logic
│       ├── back-button.tsx
│       ├── button.tsx                # variants: primary, secondary, link; optional icon
│       ├── chip.tsx                  # Generic selectable pill
│       ├── field-label.tsx           # Uppercase label (with optional hint) for fields and option groups
│       ├── form-field.tsx            # label + input + error, wired to react-hook-form
│       ├── form-screen.tsx           # Safe area + keyboard + scroll layout for forms
│       ├── input.tsx                 # type: text, email, password (with show/hide)
│       ├── notice.tsx
│       ├── screen-actions.tsx        # Pins main actions to the bottom of a FormScreen
│       ├── screen-heading.tsx        # Display heading with italic accent word
│       ├── bottom-sheet.tsx          # Slide-up panel over a dimmed screen
│       ├── confirm-sheet.tsx         # Confirm a final action (log out, remove card)
│       ├── settings-row.tsx          # Row in a grouped settings list
│       ├── tab-bar.tsx               # Floating bottom tab bar
│       ├── screen.tsx                # Safe area + scroll layout for screens without a form
│       └── status-screen.tsx         # Full-screen loading / message / error state
├── features/
│   └── auth/
│       ├── components/               # Auth-only UI (auth-footer, password-strength-meter)
│       ├── hooks/                    # use-login-form, use-sign-up-form, ...
│       ├── providers/
│       │   └── auth-provider.tsx     # AuthProvider + useAuth: the one auth state source
│       ├── auth.constants.ts         # Password rules, callback path
│       ├── auth.errors.ts            # Supabase error → friendly message
│       ├── auth.messages.ts          # All user-facing auth copy
│       ├── auth.schemas.ts           # Zod form schemas (validation)
│       ├── auth.service.ts           # Supabase Auth calls only
│       ├── auth.types.ts             # Shared auth types
│       └── auth.utils.ts             # Pure helpers: password strength, link parsing
│   ├── profile/                      # Profile tab: use-profile, profile.messages
│   ├── cards/                        # Encrypted card data and card screens
│   │   ├── components/               # card-face (the one card drawing), card-preview, card-list-item, card-color-picker, card-form, card-details-view, card-detail-row, card-status-screen, edit-card-form, network-mark, success-mark, empty-vault, wallet-header, wallet-stats, upcoming-bill-banner
│   │   ├── hooks/                    # use-cards, use-card-mutations, use-card-secrets, use-bin-lookup, use-card-form (add + edit), use-card-details, use-card-face-details, use-bill-reminder-sync, use-bills, use-wallet-home, use-copy-card-detail
│   │   ├── cards.constants.ts        # Networks, types, colors, limits
│   │   ├── cards.bin.ts              # Best-effort BIN lookup via the Edge Function
│   │   ├── cards.reminders.ts        # Plans bill reminder dates (pure, tested)
│   │   ├── cards.messages.ts         # User-facing card copy
│   │   ├── cards.schemas.ts          # Add/edit form rules (Luhn, expiry, CVV, due day)
│   │   ├── cards.service.ts          # CRUD on payment_cards; encrypts secrets
│   │   ├── cards.types.ts            # PaymentCard, CardSecrets, PaymentCardInput, BinInfo
│   │   └── cards.utils.ts            # Network detection, formatting, BIN prefill, due dates
│   └── vault/
│       ├── components/               # recovery-key-card
│       ├── hooks/                    # use-vault-setup-form, use-vault-unlock-form, use-vault-recovery-form
│       ├── providers/
│       │   └── vault-provider.tsx    # VaultProvider + useVault: lock state, key in memory
│       ├── vault.constants.ts        # Passphrase length, auto-lock time
│       ├── vault.crypto.ts           # Argon2id, AES-256-GCM, HKDF, recovery key
│       ├── vault.key-storage.ts      # Biometric copy of the vault key (SecureStore)
│       ├── vault.messages.ts         # User-facing vault copy
│       ├── vault.schemas.ts          # Passphrase form rules (zod)
│       ├── vault.service.ts          # Read/write the `vaults` row
│       └── vault.types.ts
├── lib/                              # App-wide infrastructure
│   ├── auth-storage.ts               # Chunked SecureStore adapter for the session
│   ├── clipboard.ts                  # Copy secrets; clears the clipboard after 30 s
│   ├── env.ts                        # Validated EXPO_PUBLIC_* environment variables
│   ├── format.ts                     # Greeting, first name, initials
│   ├── notifications.ts              # Local notifications: permission, schedule, cancel
│   ├── navigation.messages.ts        # Tab labels
│   ├── pkce-crypto.ts                # Web Crypto polyfill for Hermes
│   ├── query-client.ts               # TanStack Query client (server data cache)
│   ├── supabase.ts                   # Supabase client
│   ├── theme.ts                      # Colors for native-only props, fonts, nav theme
│   └── utils.ts                      # cn() class merging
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
- `src/features/<feature>/`: Everything that belongs to one feature: its
  components, hooks, providers, service, schemas and types. A feature may
  import from `components/` and `lib/`, never from another feature's internals.
- `src/lib/`: Shared infrastructure such as the Supabase client, secure storage,
  crypto compatibility, theme values and utilities.
- `src/providers/`: Composition of app-wide providers only. A provider that
  belongs to a feature lives in that feature's `providers/` folder.
- `global.css`: The design tokens. Style with `className` utilities; use
  `src/lib/theme.ts` only for props that can't take a class (icon colors etc.).
- `assets/`: Application fonts, images and icons.
- `docs/design/`: Original visual references. Do not modify these files during
  ordinary UI implementation.

Create future feature folders such as `cards/` or `settings/` only when their
implementation begins. Do not add empty or speculative architecture.

## 5.2 Naming conventions

| What                    | Convention                                           | Example                                   |
| ----------------------- | ---------------------------------------------------- | ----------------------------------------- |
| Files and folders       | kebab-case, always lowercase                         | `password-input.tsx`, `use-login-form.ts` |
| Feature modules         | `<feature>.<role>.ts`                                | `auth.service.ts`, `auth.schemas.ts`      |
| Routes                  | Expo Router rules (kebab-case, `(group)`, `_layout`) | `reset-password.tsx`                      |
| Components              | PascalCase, named export (routes use default export) | `export function PasswordInput`           |
| Component props type    | `<Component>Props`; exported from `components/ui`    | `PasswordInputProps`                      |
| Route screens           | `<Name>Screen`, layouts `<Name>Layout`               | `LoginScreen`, `AuthLayout`               |
| Hooks                   | `use` + PascalCase, file `use-*.ts`                  | `useLoginForm` in `use-login-form.ts`     |
| Booleans                | `is` / `has` / `should` prefix                       | `isSubmitting`, `isRecoveryPending`       |
| Constants               | UPPER_SNAKE_CASE                                     | `MIN_PASSWORD_LENGTH`                     |
| Feature-only components | Prefixed with the feature                            | `AuthHeading`, `AuthScreen`               |

Kebab-case file names match Expo Router routes and React Native Reusables
(`components.json` installs components as `components/ui/<name>.tsx`), and avoid
case-only renames, which Git on Windows and macOS doesn't notice.

**Imports:** use `./` only for files in the same folder; use the `@/` alias for
everything else. Never use `../`.

**Spacing:** components don't set their own outer margins. The parent screen
passes them through `className` (e.g. `<Notice className="mt-4" />`).

## 5.3 Planned structure for the vault and cards features

The target structure once the vault and cards stages (§15.1) are done. Create
each file in the stage that needs it, never in advance.

```text
supabase/                              # Supabase CLI project (committed)
├── migrations/                        # One SQL file per schema change (tables, RLS)
└── functions/
    └── bin-lookup/index.ts            # Edge Function: first 6–8 digits → bank info

src/
├── app/(app)/
│   ├── vault/
│   │   ├── setup.tsx                  # Create passphrase + show recovery key
│   │   └── unlock.tsx                 # Biometric / passphrase unlock
│   ├── home.tsx                       # Empty state or card stack
│   ├── cards/
│   │   ├── add.tsx
│   │   ├── saved.tsx
│   │   └── [cardId]/
│   │       ├── index.tsx              # Details: reveal, copy, remove
│   │       └── edit.tsx
│   └── bills.tsx
├── features/
│   ├── vault/
│   │   ├── components/                # Vault-only UI (recovery key display, ...)
│   │   ├── hooks/                     # use-vault-setup-form, use-vault-unlock, ...
│   │   ├── providers/vault-provider.tsx   # Lock state + vault key in memory
│   │   ├── vault.crypto.ts            # encrypt, decrypt, deriveKey, wrapKey, unwrapKey
│   │   ├── vault.constants.ts         # Passphrase length, auto-lock time
│   │   ├── vault.key-storage.ts       # Biometric copy of the vault key
│   │   ├── vault.messages.ts
│   │   ├── vault.service.ts           # Read/write the `vaults` row
│   │   ├── vault.schemas.ts           # Passphrase rules (zod)
│   │   └── vault.types.ts
│   └── cards/
│       ├── components/                # card-face, card-list-item, card-preview, network-mark, ...
│       ├── hooks/                     # use-cards, use-card, use-card-form, use-card-details, use-bin-lookup, ...
│       ├── cards.constants.ts         # Networks, colors, reminder defaults
│       ├── cards.messages.ts
│       ├── cards.schemas.ts           # Form rules: Luhn, expiry, CVV length (zod)
│       ├── cards.service.ts           # CRUD on `payment_cards` (encrypts/decrypts via vault)
│       ├── cards.types.ts             # PaymentCard, CardSecrets, ...
│       └── cards.utils.ts             # Network detection, formatting, masking, next due date
├── components/ui/                     # Generic pieces, including chip for selectable options
└── lib/
    └── query-client.ts                # TanStack Query client
    └── clipboard.ts                   # Copy secrets, auto-clear after 30 s
```

**Dependency direction:** `app/` → `features/` → `components/`, `lib/`.
`features/vault` uses `features/auth` only through `useAuth()`.
`features/cards` may use `features/vault` (to encrypt/decrypt), never the
reverse. `features/profile` (Profile tab) may use `features/auth` and
`features/vault`. `components/` never imports from `features/`.

---

# 6. Main Application Flows

## 6.1 Application startup and authentication

```mermaid
flowchart TD
    A[Launch application] --> B[Load local session]
    B --> C{Valid session?}

    C -- No --> D[Login or signup screen]
    D --> E[Supabase Auth]
    E --> F{Authentication successful?}

    F -- No --> G[Show safe error]
    G --> D

    F -- Yes --> H[Initialize vault]
    C -- Yes --> H

    H --> I{Vault available?}
    I -- No --> J[Vault unlock or recovery]
    I -- Yes --> K[Wallet home]

    J --> K
```

Supabase Auth handles authentication. The application owns its login and registration UI.

Never build a custom password-storage system.

Authentication and vault encryption are separate concerns. A successful Supabase login must not automatically expose the vault encryption key.

## 6.2 Adding a card

```mermaid
flowchart TD
    A[Tap Add Card] --> B{Choose method}

    B --> C[Manual entry]
    B --> D[Camera and OCR]
    B --> E[NFC experiment]

    C --> F[Review card information]
    D --> F

    E --> G{Useful information available?}
    G -- Yes --> F
    G -- No --> C

    F --> H[Validate information]
    H --> I[Encrypt sensitive payload]
    I --> J[Save encrypted record]
    J --> K[Sync encrypted record]
    K --> L[Display saved card]
```

OCR and NFC output must always be treated as suggestions.

The user must review and confirm extracted information before saving.

Do not assume NFC can retrieve a complete card number or expiry date. Capabilities depend on the physical card, issuer, and supported technology.

## 6.3 Revealing card details

```mermaid
sequenceDiagram
    participant U as User
    participant UI as Card screen
    participant BIO as Biometric service
    participant KEY as Vault key service
    participant DB as Card repository

    U->>UI: Tap reveal
    UI->>BIO: Request authentication
    BIO-->>UI: Authentication successful
    UI->>KEY: Request protected vault key
    KEY-->>UI: Key available
    UI->>DB: Read encrypted card record
    DB-->>UI: Ciphertext
    UI->>KEY: Decrypt payload
    KEY-->>UI: Card data in memory
    UI-->>U: Temporarily display details
```

Biometric authentication must protect access to the vault key, not merely toggle the visibility of text.

Sensitive details should be masked by default.

Lock the vault after an appropriate timeout, app backgrounding, logout, or device policy event. Clear sensitive screen state when locking.

**Copy:** the copy buttons (number, expiry, CVV) follow the same path: an unlocked vault is required, the decrypted value goes to the clipboard, and the clipboard is cleared after 30 seconds. Show a short "Copied, clears in 30 s" message.

---

# 7. Data Model

## 7.1 Supabase tables

Every table has Row Level Security enabled; users can only read and write their own rows.

### `profiles`

| Column                  | Type        | Purpose                                           |
| ----------------------- | ----------- | ------------------------------------------------- |
| id                      | UUID        | References `auth.users.id`                        |
| full_name               | text        | Display name                                      |
| reminder_days_before    | integer     | Default reminder offset for new cards (default 2) |
| created_at / updated_at | timestamptz | Timestamps                                        |

### `vaults` (one row per user)

| Column                           | Type        | Purpose                                                                        |
| -------------------------------- | ----------- | ------------------------------------------------------------------------------ |
| user_id                          | UUID        | Owner, primary key                                                             |
| kdf                              | text        | Key-derivation algorithm and version, e.g. `argon2id-v1` or `pbkdf2-sha256-v1` |
| kdf_params                       | jsonb       | Salt and cost parameters (salt is random per user)                             |
| wrapped_vault_key                | text        | The vault key encrypted with the passphrase-derived key                        |
| wrapped_vault_key_nonce          | text        | Nonce for the above                                                            |
| recovery_wrapped_vault_key       | text        | The vault key encrypted with the recovery key (nullable)                       |
| recovery_wrapped_vault_key_nonce | text        | Nonce for the above                                                            |
| key_version                      | integer     | Vault key version, for rotation                                                |
| created_at / updated_at          | timestamptz | Timestamps                                                                     |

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
| color                   | text        | No         | Card art theme                                     |
| due_day                 | smallint    | No         | Payment due day of month (1–31), credit cards only |
| reminder_enabled        | boolean     | No         | Due-date reminder on/off                           |
| reminder_days_before    | smallint    | No         | Days before the due date                           |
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

### BIN lookup (Edge Function `bin-lookup`)

1. While typing, the app detects the network and validates the number offline.
2. After 6+ digits (debounced ~500 ms) the app calls `bin-lookup` with **only the first 6–8 digits**.
3. The function requires a signed-in user, checks `bin_cache`, and otherwise calls binlist.net. No key is required; a future paid provider key belongs in a Supabase secret, never in the app.
4. The result **pre-fills** bank, card type and card level. Every field stays editable, and a failed lookup simply leaves them empty for manual entry.

The full card number never leaves the device, and the app never calls the third-party provider directly.

## 7.2 Sensitive data policy

| Data                                                             | Policy                                                              |
| ---------------------------------------------------------------- | ------------------------------------------------------------------- |
| Full card number, CVV, expiry, name on card                      | Stored **only** inside `encrypted_payload`, encrypted on the device |
| Last 4 digits, network, bank, card name, due day                 | Stored in plain columns (needed without unlocking)                  |
| Card PIN, OTP, magnetic-stripe/track data, net-banking passwords | **Never** collected or stored                                       |

Decrypted values live in memory only while the vault is unlocked, and are never written to logs, analytics, crash reports, AsyncStorage or plain local files.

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

The vault is **zero-knowledge**: card secrets are encrypted on the device with a key that only the user can unlock. Supabase stores ciphertext and can never decrypt it. This is the same model used by password managers such as Bitwarden and 1Password.

Storing full card numbers and CVV is acceptable for private distribution under this design. Before publishing the app widely, obtain an independent security review.

## 8.1 Key model (vault passphrase)

```text
vault passphrase ──KDF (Argon2id / PBKDF2, per-user salt)──► key-encryption key (KEK)
random 256-bit vault key ──AES-256-GCM with KEK──► wrapped_vault_key (stored in Supabase)
card payload ──AES-256-GCM with vault key, fresh nonce──► encrypted_payload (stored in Supabase)
```

1. **Setup (first time):** the user chooses a vault passphrase. The app generates a random vault key, wraps it with the passphrase-derived key and stores only the wrapped key and KDF parameters in `vaults`.
2. **Recovery key:** the app shows a one-time random recovery key that also wraps the vault key. The user writes it down. It is the only way back if the passphrase is forgotten.
3. **Unlock on a new device:** log in, enter the passphrase, unwrap the vault key.
4. **Daily unlock:** after a passphrase unlock, the vault key is kept in Expo SecureStore (Android Keystore) behind biometric authentication, so fingerprint/face unlocks the vault.
5. **Change passphrase:** re-wrap the same vault key; card records do not need re-encryption.
6. **Forgot passphrase:** on the unlock screen, "Forgot passphrase?" asks for the recovery key, checks it on the device, then sets a new passphrase (same vault key, new salt). The recovery key keeps working afterwards.

## 8.2 Security requirements

1. Encrypt card payloads on the device before any network call.
2. Use authenticated encryption (AES-256-GCM) from a maintained, reviewed library. Never implement cryptography yourself.
3. Generate a fresh random nonce for every encryption.
4. Never send the passphrase, recovery key or plaintext vault key to Supabase, and never derive the vault key from the Supabase login password or session.
5. A successful Supabase login does not unlock the vault.
6. Mask card details by default; reveal and copy require an unlocked vault (biometric or passphrase).
7. Clear the clipboard 30 seconds after copying a card value.
8. Block screenshots and hide content in the app switcher on screens that show card details.
9. Auto-lock the vault after inactivity, on backgrounding and on logout, and clear decrypted data from memory.
10. Keep card data out of logs, analytics and crash reports.
11. Use synthetic card numbers in tests and screenshots, never real ones.
12. Threat-model rooted devices, backups, lost devices and account takeover before release.

## 8.3 Local storage rules

| Item                                   | Where                                    |
| -------------------------------------- | ---------------------------------------- |
| Supabase session                       | Expo SecureStore (chunked adapter)       |
| Vault key (after unlock)               | Expo SecureStore, biometric-protected    |
| Vault passphrase, recovery key         | Never stored                             |
| Encrypted card cache (optional, later) | Local database storing ciphertext only   |
| Decrypted card data                    | Memory only, while the vault is unlocked |

Native crypto, biometrics and screen protection need an **Expo development build**; Expo Go is no longer sufficient once the vault is implemented.

---

# 9. Technology Responsibilities

| Concern                | Technology / approach                                                                        |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| Android application    | React Native + Expo                                                                          |
| Language               | TypeScript                                                                                   |
| Navigation             | Expo Router                                                                                  |
| UI primitives          | Own `components/ui` (React Native Reusables-compatible)                                      |
| Styling                | NativeWind                                                                                   |
| Icons                  | lucide-react-native                                                                          |
| Forms                  | React Hook Form + Zod                                                                        |
| Backend client         | `@supabase/supabase-js`                                                                      |
| Authentication         | Supabase Auth                                                                                |
| Remote data            | Supabase PostgreSQL + RLS                                                                    |
| Server state           | TanStack Query (cards, bills)                                                                |
| Global client state    | React Context (auth, vault lock state)                                                       |
| Encryption / KDF       | `react-native-quick-crypto` (AES-256-GCM, PBKDF2/scrypt), or another reviewed native library |
| Key protection         | Expo SecureStore (Android Keystore) with biometric access                                    |
| Biometrics             | Expo SecureStore `requireAuthentication` (no extra library needed)                           |
| Copy to clipboard      | `expo-clipboard` through `src/lib/clipboard.ts` (auto-clear after 30 s)                      |
| Screenshot protection  | `expo-screen-capture`                                                                        |
| Card number validation | `card-validator` (Luhn, network detection, expiry; custom RuPay rules if missing)            |
| Bank detection         | Supabase Edge Function `bin-lookup` + `bin_cache` table                                      |
| Database schema        | Supabase CLI migrations in `supabase/migrations/`                                            |
| Due-date reminders     | `expo-notifications` (local notifications)                                                   |
| Camera / OCR           | Expo Camera + ML Kit (later)                                                                 |
| NFC                    | Evaluate later                                                                               |
| Tests                  | Jest (`jest-expo`), React Native Testing Library                                             |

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
| `(app)/profile`                                                 | 12, 13 | Profile, settings, log out                           |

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

## Component tests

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
- Produce an Android APK using EAS Build or a local Android build.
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
EXPO_PUBLIC_SUPABASE_ANON_KEY=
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
- Add NFC only after validating actual feasibility and compatibility.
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

| Stage                               | Goal                                                                                                                                                 | Main files                                                                                                           | Done when                                                                            |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| **0. Foundation** ✅                | Commit pending work; add `profiles` (migration + RLS); set `android.package`; switch to a development build; add the TanStack Query provider         | `supabase/migrations/`, `app.json`, `lib/query-client.ts`, `providers/app-providers.tsx`                             | App runs as a dev build on the emulator; a profile row exists per user               |
| **1. Vault crypto core** (no UI) ✅ | Add the crypto library; implement and test encrypt/decrypt and key wrapping; `vaults` table                                                          | `features/vault/vault.crypto.ts`, `vault.types.ts`, `vault.service.ts`, migration                                    | Unit tests prove round-trips, wrong-key failure and tamper detection                 |
| **2. Vault setup and unlock** ✅    | Passphrase setup, recovery key, biometric + passphrase unlock, auto-lock; signed-in users without an unlocked vault are sent to setup/unlock         | `features/vault/providers`, `hooks`, `components`, `app/(app)/vault/*`                                               | Set up, lock, unlock with fingerprint, unlock on a fresh install with the passphrase |
| **3. Cards data layer** (no UI) ✅  | `payment_cards` table; types, schemas (Luhn, expiry, CVV), utils (network, formatting, masking, next due date); service with encryption; query hooks | `features/cards/cards.*.ts`, `hooks/use-cards.ts`, migration                                                         | Unit tests cover validation, utils and the encrypt-on-save path                      |
| **4. BIN lookup** ✅                | Edge Function, `bin_cache`, `use-bin-lookup` hook                                                                                                    | `supabase/functions/bin-lookup/`, migration, `features/cards/cards.bin.ts`, `features/cards/hooks/use-bin-lookup.ts` | BIN metadata lookup is cached; failures fall back to manual entry                    |
| **5. Add card** ✅                  | Add-card screen (design 08) with live card preview, formatting, network mark, pre-fill; "Card saved" (09)                                            | `app/(app)/cards/add.tsx`, `saved.tsx`, `features/cards/components/card-preview.tsx`, `hooks/use-add-card-form.ts`   | A card is saved encrypted and shows on the saved screen                              |
| **6. Home** ✅                      | Empty state (06) and scrolling card list with quick copy                                                                                             | `app/(app)/home.tsx`, `features/cards/components/card-list-item.tsx`                                                 | Saved cards list masked; empty state for new users                                   |
| **7. Card details** ✅              | Reveal, copy with 30 s clipboard clear, screenshot blocking, edit, remove with confirmation (10)                                                     | `app/(app)/cards/[cardId]/*`                                                                                         | Copy works and clears; edit and remove update the list                               |
| **8. Bills** ✅                     | Upcoming due dates for credit cards (11)                                                                                                             | `app/(app)/bills.tsx`, `features/cards/components/bill-*`                                                            | Cards sorted by next due date                                                        |

Bill reminder notifications are done (see §18). Camera/OCR and biometric polish follow in Phase 5.

### Rules for every stage

1. Work on its own Git branch (`feat/cards-stage-<n>-<name>`) and merge only when done.
2. Follow §5.2 and §5.3: put files exactly where §5.3 says; create them only in the stage that needs them.
3. Database changes go through a migration in `supabase/migrations/`, never by hand in the dashboard only.
4. Pass `npm run lint`, `npm run typecheck`, `npm test` and `npm run format:check`.
5. Check the screens on the Android emulator against the design PNGs.
6. Update this document if the stage changed a decision, a table or the structure.
7. Use synthetic card numbers only (e.g. Visa test number `4111 1111 1111 1111`).

---

# 16. Mandatory Rules for GitHub Copilot

These rules apply to all implementation tasks.

## 16.1 Before making changes

1. Read this architecture document.
2. Inspect the existing repository structure.
3. Inspect the current package versions and Expo SDK.
4. Inspect relevant existing code before creating replacements.
5. For UI tasks, inspect the relevant PNG and HTML references in `docs/design/`.
6. Understand existing behavior before changing it.

## 16.2 UI and design rules

1. The files inside `docs/design/` are the primary visual references.
2. Inspect the actual PNG and HTML files. Do not guess their contents.
3. Do not invent a new design when a supplied reference exists.
4. Follow the extracted colors, typography, spacing, radii, and component patterns.
5. Use centralized design tokens.
6. Use React Native components, not web components.
7. Do not use a WebView to render the supplied HTML as the application UI.
8. Use React Native Reusables and NativeWind.
9. Maintain the dark-only theme.
10. Reuse common components instead of duplicating visual implementations.
11. Compare the result with the supplied PNG references.
12. Preserve the original design intent when adapting web-specific layout behavior to React Native.
13. Do not add unnecessary animations or visual effects.
14. Do not replace supplied assets with arbitrary alternatives.

## 16.3 Architecture rules

1. Follow the feature-first project structure.
2. Keep Expo Router files thin.
3. Keep business logic outside presentation components.
4. Use dedicated services for external integrations.
5. Avoid unnecessary global state.
6. Do not create speculative abstractions.
7. Do not create every proposed folder in advance.
8. Preserve existing working behavior.
9. Follow current Expo SDK compatibility.

## 16.4 Security rules

1. Never collect or store card PINs, OTPs, track data or net-banking passwords.
2. Card number, CVV, expiry and name on card exist outside memory **only** inside the encrypted payload.
3. Never log secrets, tokens, encryption keys, or card details.
4. Never store plaintext sensitive card data in Supabase or local storage.
5. Never ship a Supabase service-role key in the application.
6. Never implement homemade cryptography.
7. Never assume that authentication alone unlocks the vault.
8. Do not use real payment-card data in tests or mock screenshots.

## 16.5 Implementation workflow

For each task:

1. Understand the requested feature.
2. Inspect relevant existing code and design references.
3. Identify the smallest set of files that need modification.
4. Implement the change.
5. Follow the established design system.
6. Run relevant checks and tests.
7. Fix issues introduced by the change.
8. Explain the files changed, dependencies added, commands run, and any remaining manual steps.

Do not modify unrelated files.

Do not perform large refactors unless explicitly requested.

Do not silently change product decisions or architecture.

If a design reference is missing, contradictory, or unclear, report the uncertainty instead of inventing an answer.

---

# 17. Open Decisions Before Production

Resolved: full card number and CVV are stored (end-to-end encrypted), vault passphrase key model, due-date reminders, credit and debit cards.

Still open:

- Android package name (`android.package`), required before the first development build.
- Final supported Android minimum version.
- Auto-lock timeout (suggested: 5 minutes in background).
- Whether to also store the statement date for credit cards.
- BIN lookup provider (test 2–3 with real Indian BINs; binlist.net needs no key).
- Offline support and sync conflict policy.
- Account deletion policy (delete vault and cards).
- Exact camera/OCR and NFC feasibility.
- Independent security review before any wider distribution.
- Final release and signing strategy.

---

# 18. Immediate Next Step

**Stage 6 — Home** is done: greeting with the user's first name and initials,
"Cards saved" and "Next bill" tiles, the upcoming-bill banner, a vertical
list of full cards (name and expiry decrypted in memory for display; number
masked) with quick-copy buttons for Number · CVV · Expiry (only the tapped
value is decrypted, at tap time; the clipboard clears after 30 s), and the empty state with "Add a card". Tapping the
avatar offers Lock vault / Sign out until the Profile screen exists.

All card art goes through one `CardFace` component (Home, Add card preview,
later card details). Cards have five colors (graphite, gold, jade, navy,
plum); Add card suggests an unused one. BIN-lookup bank names are tidied
("SBI CARDS AND PAYMENT SERVICES LIMITED" → "SBI Card") and stay editable.
The extra colors need migration `20261213120000_extend_card_colors.sql`.

Deferred on purpose: the bottom tab bar (Cards · Bills · Profile) arrives with
the Bills and Profile screens.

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

- `planBillReminders` (`cards.reminders.ts`) plans the next 3 reminders per
  credit card with a bill day and the reminder on, at 10:00, N days before the
  due date (handles bills on the 1st and day 31 in short months).
- `useBillReminderSync` (mounted in `(app)/_layout.tsx`) replaces the phone's
  scheduled reminders whenever the card list loads or changes (app open, add,
  edit, remove). `lib/notifications.ts` runs schedule changes one at a time and
  skips unchanged lists.
- Notification permission is asked when the first reminder needs scheduling;
  after a final "Don't allow" it is never asked again.
- All reminders are cancelled on sign-out.
- Text shows only bank, card name and last four, never number, CVV or expiry.

**Stage 8 — Bills** is done: bottom tabs (Cards · Bills · Profile) with a
custom floating `TabBar`; the Bills tab (design 11) shows upcoming credit-card bills soonest first (tap to
open the card) and a note on when reminders go out. A simple Profile tab
(design 12, trimmed) shows name, email, Lock vault now, auto-lock time and Log
out with confirmation; the Home avatar opens it. `useUserIdentity` (auth)
provides name, initials and email to Home and Profile.

Polish after Stage 8: the intro screen (design 01, `(auth)/intro`, named
"card wallet.") is the first screen signed-out users see, and "Get started"
leads to Welcome; Log out opens the slide-up sheet from design 13
(`ConfirmSheet`, built on `BottomSheet`); Remove card uses the same
`ConfirmSheet`. Use `ConfirmSheet` for every final or destructive confirmation
instead of a native alert. The design's 7-day strip was left out on purpose: with a handful of cards,
the soonest-first list is clearer than a day filter.

Left from design 12 for later: Edit profile, biometric toggle, auto-lock
choice, change password, help & privacy.

Next: a **preview APK** (standalone, small, shareable) and **EAS Update** for
shipping changes to installed apps.
