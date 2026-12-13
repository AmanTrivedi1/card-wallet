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
- A premium dark-only user interface.
- Secure synchronization of encrypted records using Supabase.
- Account, application, and security settings.

**Important:** Card Wallet is a personal card-information vault, not a payment application. It will not process payments, initiate transactions, or collect card authentication information such as CVV, PIN, or OTP.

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
│   ├── (app)/                        # Signed-in screens (guarded)
│   ├── (auth)/                       # Signed-out screens (guarded)
│   ├── _layout.tsx                   # Fonts, splash, providers, route guards
│   ├── callback.tsx                  # Email link landing (unguarded)
│   ├── index.tsx                     # Startup redirect
│   └── reset-password.tsx            # Password recovery (unguarded)
├── components/
│   └── ui/                           # Generic UI, no feature logic
│       ├── back-button.tsx
│       ├── button.tsx                # variants: primary, secondary
│       ├── checkbox.tsx
│       ├── form-field.tsx            # label + input + error, wired to react-hook-form
│       ├── input.tsx                 # type: text, email, password (with show/hide)
│       └── notice.tsx
├── features/
│   └── auth/
│       ├── components/               # Auth-only UI (auth-screen, auth-heading, ...)
│       ├── hooks/                    # use-login-form, use-sign-up-form, ...
│       ├── providers/
│       │   └── auth-provider.tsx     # AuthProvider + useAuth: the one auth state source
│       ├── auth.constants.ts         # Password and phone rules, callback path
│       ├── auth.errors.ts            # Supabase error → friendly message
│       ├── auth.messages.ts          # All user-facing auth copy
│       ├── auth.schemas.ts           # Zod form schemas (validation)
│       ├── auth.service.ts           # Supabase Auth calls only
│       ├── auth.types.ts             # Shared auth types
│       └── auth.utils.ts             # Pure helpers: phone, password strength, link parsing
├── lib/                              # App-wide infrastructure
│   ├── auth-storage.ts               # Chunked SecureStore adapter for the session
│   ├── pkce-crypto.ts                # Web Crypto polyfill for Hermes
│   ├── supabase.ts                   # Supabase client
│   ├── theme.ts                      # Colors for native-only props, fonts, nav theme
│   └── utils.ts                      # cn() class merging
└── providers/
    └── app-providers.tsx             # Composes every app-wide provider
global.css                            # Design tokens (colors, type, radii, ...)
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

---

# 7. Data Model

## 7.1 Initial Supabase tables

### `profiles`

| Column     | Type        | Purpose                    |
| ---------- | ----------- | -------------------------- |
| id         | UUID        | References `auth.users.id` |
| created_at | timestamptz | Creation timestamp         |
| updated_at | timestamptz | Update timestamp           |

### `vault_records`

| Column         | Type        | Purpose                  |
| -------------- | ----------- | ------------------------ |
| id             | UUID        | Record ID                |
| user_id        | UUID        | Record owner             |
| record_type    | text        | Initially `payment_card` |
| ciphertext     | text/bytea  | Encrypted payload        |
| nonce          | text        | Unique encryption nonce  |
| key_version    | integer     | Encryption key version   |
| schema_version | integer     | Payload format version   |
| created_at     | timestamptz | Creation timestamp       |
| updated_at     | timestamptz | Update timestamp         |

Avoid unnecessary metadata.

Do not place full card numbers or unencrypted sensitive card information in ordinary database columns.

## 7.2 Sensitive data policy

The safest initial product design is to avoid storing full PAN and retain only the minimum information needed, such as a nickname, issuer, last four digits, and other approved non-sensitive metadata.

Never collect or store:

- CVV/CVC.
- Card PIN.
- OTP.
- Magnetic stripe or track data.
- Other card authentication secrets.

If full PAN storage is considered, security and compliance implications must be reviewed before implementation.

## 7.3 Database security

- Enable Row Level Security on every user-owned table.
- Restrict select, insert, update, and delete operations to the authenticated owner.
- Use `auth.uid() = user_id` as the ownership basis.
- Never ship a Supabase service-role key in the application.
- Use migrations for database changes.
- Use separate development and production Supabase projects where practical.

---

# 8. Security Architecture — Critical

Security is a release requirement, not a future enhancement.

Storing full payment-card numbers may bring the application and its operators into PCI DSS scope, even if the app does not process payments. Private APK distribution does not automatically remove these obligations.

Obtain qualified security and compliance guidance before storing real full card numbers or sharing such functionality with others.

If full PAN storage is approved, the design must receive a proper security review.

Security design requirements:

1. Encrypt sensitive payloads on the client before network transmission.
2. Use authenticated encryption such as AES-256-GCM through maintained, reviewed cryptographic libraries.
3. Generate a fresh, unique nonce for every encryption under the same key.
4. Keep encryption keys out of source code, app constants, logs, and Supabase.
5. Use Android Keystore to protect device-specific key material.
6. Design multi-device recovery deliberately. A device-bound Keystore key cannot automatically decrypt data on another phone.
7. Never derive the vault key directly from the Supabase password or reuse a session token as an encryption key.
8. Mask sensitive information by default.
9. Do not send plaintext card data to Supabase.
10. Prevent sensitive data from entering logs, analytics, crash reports, and ordinary local persistence.
11. Clear sensitive data from memory when the vault locks or the user logs out.
12. Consider screenshot protection and clipboard exposure where platform controls allow.
13. Threat-model rooted devices, backups, device compromise, account takeover, and lost-device recovery.

Do not implement cryptography or key management from scratch.

## 8.1 Local storage rules

- Supabase session tokens: Use a supported secure storage adapter.
- Device-protected key material: Android Keystore through a maintained integration.
- Encrypted card cache: SQLite or another suitable local database may store ciphertext only.
- Plaintext sensitive card details: Memory only, for the shortest practical duration.
- Never store sensitive details in AsyncStorage, plain SQLite columns, preferences, or ordinary files.

Check compatibility with the current Expo SDK before selecting native modules.

Use an Expo development build when native capabilities are required. Expo Go is intended for compatible early UI development.

---

# 9. Technology Responsibilities

| Concern               | Technology / approach                                   |
| --------------------- | ------------------------------------------------------- |
| Android application   | React Native + Expo                                     |
| Language              | TypeScript                                              |
| Navigation            | Expo Router                                             |
| UI primitives         | React Native Reusables                                  |
| Styling               | NativeWind                                              |
| Icons                 | Compatible Lucide React Native package                  |
| Forms                 | React Hook Form + Zod, if needed                        |
| Backend client        | `@supabase/supabase-js`                                 |
| Authentication        | Supabase Auth                                           |
| Remote data           | Supabase PostgreSQL + RLS                               |
| Server state          | TanStack Query, if needed                               |
| Global client state   | React Context or Zustand, if needed                     |
| Local encrypted cache | SQLite storing ciphertext only                          |
| Key protection        | Android Keystore via reviewed native integration        |
| Biometrics            | Expo-compatible/native integration                      |
| Camera                | Expo Camera or compatible alternative                   |
| OCR                   | Evaluate ML Kit integration                             |
| NFC                   | Evaluate Android NFC support and library compatibility  |
| Tests                 | React Native Testing Library and compatible test runner |

Do not install every dependency immediately. Add dependencies when the corresponding feature is implemented.

---

# 10. Navigation and Screen Inventory

The initial navigation plan is:

| Route                    | Purpose                       |
| ------------------------ | ----------------------------- |
| `(auth)/login`           | Login                         |
| `(auth)/signup`          | Registration                  |
| `(auth)/forgot-password` | Password recovery             |
| `(app)/index`            | Wallet home                   |
| `(app)/cards/add`        | Add-card flow                 |
| `(app)/cards/scan`       | Camera scanning               |
| `(app)/cards/[cardId]`   | Card details                  |
| `(app)/settings`         | Account and security settings |

This route inventory is provisional until the actual design references are inspected.

Do not force the supplied designs into these exact routes if the actual screen structure requires a different arrangement.

Keep route components thin. Place reusable screen content and behavior inside feature modules.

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

## Phase 2 — Authentication

- Create Supabase project.
- Configure environment variables.
- Implement custom login and registration screens.
- Implement logout and password recovery.
- Configure secure session persistence.
- Add RLS-protected user profile data.
- Test authentication and session restoration.

## Phase 3 — Vault Security Foundation

- Finalize the security threat model.
- Decide whether full PAN storage is necessary.
- Review compliance implications.
- Define vault encryption and recovery.
- Integrate reviewed cryptographic and secure-storage libraries.
- Add security tests.

Do not use real payment-card information until the security design has been reviewed.

## Phase 4 — Manual Card Management

- Implement card entry.
- Add validation.
- Add confirmation before saving.
- Encrypt approved sensitive information.
- Save encrypted records.
- Implement wallet listing.
- Implement masked card details.
- Implement protected reveal.
- Implement edit and delete.
- Add synchronization and error handling.

## Phase 5 — Device Capabilities

- Add camera capture.
- Add OCR as a suggestion-only flow.
- Add NFC only after validating actual feasibility and compatibility.
- Add biometric vault unlocking.
- Test on physical Android devices.

## Phase 6 — Private APK Release

- Configure EAS or local release builds.
- Secure signing credentials.
- Test fresh installation and upgrades.
- Test vault recovery.
- Complete security review.
- Share the APK privately.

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

1. Never add CVV, PIN, OTP, or track-data storage.
2. Never log secrets, tokens, encryption keys, or card details.
3. Never store plaintext sensitive card data in Supabase.
4. Never ship a Supabase service-role key in the application.
5. Never implement homemade cryptography.
6. Never assume that authentication alone unlocks the vault.
7. Do not use real payment-card data in tests or mock screenshots.
8. Request security review before implementing full PAN storage.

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

The following items still require confirmation:

- Final supported Android minimum version.
- Whether full PAN storage is required.
- Security and compliance review if full PAN is retained.
- Vault key recovery and multi-device strategy.
- Exact camera and OCR implementation.
- NFC feasibility for target cards and devices.
- Offline synchronization conflict policy.
- Account deletion and backup deletion policy.
- Final release and signing strategy.

---

# 18. Immediate Next Step for Copilot

The next task is **Design Analysis and UI Foundation**, not backend implementation.

Copilot should first:

1. Read this complete architecture document.
2. Inspect `C:\personal\card-wallet\docs\design`.
3. Identify all PNG and HTML files.
4. Open and analyze each design reference.
5. Create a design inventory showing the available screens.
6. Extract the actual colors, typography, spacing, radii, and reusable components.
7. Propose the design-token structure and reusable component list.
8. Present the findings and implementation plan before making substantial UI changes.

After the design analysis is reviewed, implement the screens one by one using the supplied designs.

**Do not start Supabase integration, real card storage, or vault encryption as part of this design-analysis task.**

The immediate objective is to establish a consistent, high-quality React Native UI that accurately follows the supplied screen designs.
