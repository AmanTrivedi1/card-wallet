# Card Wallet

An Android-first app for keeping your payment cards organized in one
private vault, with bill reminders so a due date never slips. Built with
Expo (React Native), Expo Router, NativeWind and Supabase.

Choose **Profile → Appearance** to preview Light or Dark with one of five
accent colors or enter a six-digit HEX code such as `#FF8855`. The app keeps your
original color and adjusts its shade for contrast when needed. Tap **Done** to remember it on this device, or dismiss
the sheet to cancel. The default is Dark with Lime. Saved card colors stay the same.

> Card Wallet stores card details for your own reference. It never makes
> payments and never asks for a PIN or OTP. The full card number and CVV are
> **end-to-end encrypted on your phone** before they are saved: the server only
> ever sees locked data. See [Arc: how your data is stored](#arc-how-your-data-is-stored).

## Demo

|                               Intro                                |                               Welcome                                |                                Sign up                                |                               Log in                                |
| :----------------------------------------------------------------: | :------------------------------------------------------------------: | :-------------------------------------------------------------------: | :-----------------------------------------------------------------: |
| <img src="assets/demo/img9.jpeg" width="200" alt="Intro screen" /> | <img src="assets/demo/img8.jpeg" width="200" alt="Welcome screen" /> | <img src="assets/demo/img10.jpeg" width="200" alt="Sign up screen" /> | <img src="assets/demo/img7.jpeg" width="200" alt="Log in screen" /> |

|                              Create your vault                               |                            Empty vault                            |                                   Your cards                                    |                                Bill dates                                 |
| :--------------------------------------------------------------------------: | :---------------------------------------------------------------: | :-----------------------------------------------------------------------------: | :-----------------------------------------------------------------------: |
| <img src="assets/demo/img6.jpeg" width="200" alt="Vault passphrase setup" /> | <img src="assets/demo/img2.jpeg" width="200" alt="Empty vault" /> | <img src="assets/demo/img5.jpeg" width="200" alt="Card list with quick copy" /> | <img src="assets/demo/img4.jpeg" width="200" alt="Upcoming bill dates" /> |

|                                       Profile                                       |
| :---------------------------------------------------------------------------------: |
| <img src="assets/demo/img3.jpeg" width="200" alt="Profile and security settings" /> |

## Arc: how your data is stored

Card Wallet uses **Supabase** for two things: signing in, and storing your
cards. The important idea: **your cards are locked on your phone before they
leave it**, with a key that only your phone can open.

### 1. Where the key lives

```mermaid
flowchart LR
  subgraph Phone["📱 Your phone (keys live here)"]
    P[Vault passphrase<br/>never sent anywhere] --> K[Vault key<br/>random, kept in memory]
    K --> C[Your cards<br/>readable only on screen]
  end
  subgraph Cloud["☁️ Supabase (locked data only)"]
    LK[Locked vault key]
    LC[Locked cards]
  end
  K -- locked copy --> LK
  C -- locked copy --> LC
```

- When you create your vault, the phone generates a **random vault key**.
- Your **vault passphrase** is turned into a second key with **Argon2id**
  (64 MiB memory, 3 passes) and used to lock the vault key with **AES-256-GCM**.
  Only that locked copy is saved in Supabase.
- A second locked copy uses your **recovery key** (shown once at setup), so you
  can reset a forgotten passphrase. Nobody else can.
- Unlocking downloads the locked copy and opens it **on the phone**. The real
  key stays in memory only, and the vault locks again after 5 minutes in the
  background. Fingerprint unlock keeps a copy in the phone's secure storage.

### 2. Signing in (Supabase Auth)

Accounts are handled by Supabase Auth (email and password, PKCE flow).
Passwords are stored by Supabase as a **bcrypt hash**, a one-way scramble that
cannot be turned back into the password. Your login password and your vault
passphrase are **separate**: the passphrase never reaches Supabase.

### 3. The database

```mermaid
erDiagram
  AUTH_USERS ||--o| PROFILES : has
  AUTH_USERS ||--o| VAULTS : has
  AUTH_USERS ||--o{ PAYMENT_CARDS : owns
  AUTH_USERS {
    uuid id PK
    text email
    text encrypted_password "bcrypt hash"
  }
  PROFILES {
    uuid id PK
    text full_name
    smallint reminder_days_before
  }
  VAULTS {
    uuid user_id PK
    text kdf "argon2id-v1"
    text wrapped_vault_key "locked by passphrase"
    text recovery_wrapped_vault_key "locked by recovery key"
  }
  PAYMENT_CARDS {
    uuid id PK
    uuid user_id FK
    text issuer_name
    text card_name
    text network
    text last_four
    smallint due_day
    text encrypted_payload "locked secrets"
    text payload_nonce
  }
```

Each card is split into two parts:

| Stored as readable data (needed for lists and reminders) | Stored **only encrypted** (`encrypted_payload`) |
| -------------------------------------------------------- | ----------------------------------------------- |
| Bank and card name, credit or debit, network, color      | Full card number                                |
| Last four digits                                         | CVV                                             |
| Bill day and reminder settings                           | Expiry date                                     |
|                                                          | Name on card                                    |

- `encrypted_payload` is the card's secrets locked with AES-256-GCM. Without
  the vault key it is unreadable, to Supabase, to the developer, to anyone.
- `payload_nonce` is a random "one-time number" made fresh for every save, so
  the same card saved twice looks completely different.
- **Row Level Security** is on for every table: a signed-in user can only read
  and change their own rows.

### 4. What happens when you save a card

```mermaid
sequenceDiagram
  participant You
  participant Phone as Card Wallet (phone)
  participant DB as Supabase
  You->>Phone: Enter number, CVV, expiry, name
  Phone->>Phone: Lock secrets with the vault key (AES-256-GCM)
  Phone->>DB: Save bank, last four, bill day + locked secrets
  DB-->>Phone: Saved (can't read the locked part)
  Note over Phone,DB: Reveal and copy decrypt on the phone, only when you tap
```

The app requests screenshot protection on password, vault and sensitive card
screens. It marks sensitive Android clipboard copies as private and attempts
to clear them after 30 seconds if the text is unchanged. iOS uses local-only
copies with system expiry. Bill reminders show due timing without identifying
the bank or card.

The full design notes are in [docs/architecture/architecture.md](docs/architecture/architecture.md).

## Getting started

Requirements: Node.js LTS and npm. Android Studio is optional (EAS can build
in the cloud).

```bash
npm install
cp .env.example .env   # then fill in the two Supabase values
npm start              # starts Metro; press "a" for Android, "w" for web
```

The app needs a Supabase project. See [docs/auth-setup.md](docs/auth-setup.md)
for the environment variables, the email redirect URLs to allow, and how
sessions are stored. Restart Metro after changing `.env`.

Native modules (SecureStore, crypto) need a development build rather than Expo
Go for the full experience: `npx expo run:android` locally, or
`npx eas-cli@latest build --profile development`.

## Scripts

| Command                | What it does                              |
| ---------------------- | ----------------------------------------- |
| `npm start`            | Start the Metro dev server                |
| `npm run android`      | Build and install the Android dev build   |
| `npm run web`          | Start and open in the browser             |
| `npm run lint`         | Lint with ESLint (`lint:fix` to auto-fix) |
| `npm run typecheck`    | Type-check with TypeScript                |
| `npm test`             | Run unit tests with Jest (`test:watch`)   |
| `npm run format`       | Sort imports and format every file        |
| `npm run format:check` | Check formatting without changing files   |
| `npm run check`        | Run all of the checks above               |

`npm run check` runs by itself before every push, through `.githooks/pre-push`, and
stops the push when it fails. `npm install` sets this up. GitHub Actions runs the
same command on every push and pull request.

To send an over-the-air update, open **Actions → Send update → Run workflow** on
GitHub. It runs the checks, then publishes `main` to the preview apps. It needs an
`EXPO_TOKEN` repository secret, and cannot ship native changes.

## Project structure

```text
src/
├── app/            # Routes (Expo Router): one file per screen
├── components/ui/  # Generic UI: button, inputs, notice, ...
├── features/       # auth, bills, cards (including NFC), profile, vault
├── lib/            # Supabase client, env, notifications, clipboard, storage
├── providers/      # App-wide provider composition
├── theme/          # Appearance, palettes, typography and navigation
└── utils/          # Shared date, text and class name helpers
global.css          # Design tokens (colors, type scale, radii)
```

The full structure, folder responsibilities and **naming conventions** are in
[docs/architecture/architecture.md §5](docs/architecture/architecture.md). Please follow them.
Screen designs live in [docs/design/](docs/design/).

## Tech stack

- **Expo SDK 58** with Expo Router (file-based routing, typed routes)
- **NativeWind v5** (Tailwind CSS) for styling; palettes in `src/theme/colors.ts` and utility tokens in `global.css`
- **react-hook-form + zod** for forms and validation
- **Supabase** for authentication (PKCE flow, sessions in SecureStore) and
  the encrypted card database (Row Level Security on every table)
- **react-native-quick-crypto** for Argon2id, AES-256-GCM and HKDF
- **expo-notifications** for local bill reminders, **expo-screen-capture**
  to block screenshots on card screens
- **EAS Build and EAS Update** for shareable APKs and over-the-air updates
- **Jest** (`jest-expo`) for unit tests; **ESLint** and **Prettier** for code style
