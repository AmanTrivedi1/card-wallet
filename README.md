# Card Wallet

A private, Android-first app for keeping your payment cards organized in one
dark, quiet vault. Built with Expo (React Native), Expo Router, NativeWind and
Supabase.

> Card Wallet stores card details for reference only. It never processes
> payments or collects CVV, PIN or OTP codes.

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
| `npm run android`      | Start and open on Android                 |
| `npm run web`          | Start and open in the browser             |
| `npm run lint`         | Lint with ESLint (`lint:fix` to auto-fix) |
| `npm run typecheck`    | Type-check with TypeScript                |
| `npm test`             | Run unit tests with Jest (`test:watch`)   |
| `npm run format`       | Format every file with Prettier           |
| `npm run format:check` | Check formatting without changing files   |

Before opening a pull request, run `npm run lint`, `npm run typecheck`,
`npm test` and `npm run format:check`.

## Project structure

```text
src/
├── app/            # Routes (Expo Router): one file per screen
├── components/ui/  # Generic UI: button, inputs, notice, ...
├── features/auth/  # Everything auth: screens' hooks, service, schemas, provider
├── lib/            # Supabase client, env, secure storage, theme, utils
└── providers/      # App-wide provider composition
global.css          # Design tokens (colors, type scale, radii)
```

The full structure, folder responsibilities and **naming conventions** are in
[docs/architecture/Arc.md §5](docs/architecture/Arc.md). Please follow them.
Screen designs live in [docs/design/](docs/design/).

## Tech stack

- **Expo SDK 58** with Expo Router (file-based routing, typed routes)
- **NativeWind v5** (Tailwind CSS) for styling; tokens in `global.css`
- **react-hook-form + zod** for forms and validation
- **Supabase** for authentication (PKCE flow, sessions in SecureStore)
- **Jest** (`jest-expo`) for unit tests; **ESLint** and **Prettier** for code style
