# Authentication setup

## Environment

Copy `.env.example` to `.env` and set `EXPO_PUBLIC_SUPABASE_URL` and
`EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the Supabase project's Connect
dialog. Use only the publishable key (or legacy anon key); never put a
service-role or `sb_secret_` key in the mobile app. The root `.env` is ignored
by Git. Restart Metro after changing either value.

## Supabase email links

The app's registered URL scheme is `cardwallet`. In Supabase Dashboard, open
**Authentication → URL Configuration** and add this exact URL under
**Additional Redirect URLs**:

```text
cardwallet://callback
```

The app requests this redirect for signup confirmation and password recovery.
Keep the Supabase confirmation and recovery email templates wired through
`{{ .ConfirmationURL }}` so Supabase can validate the link and return the
session to the app. If a custom template links to `{{ .SiteURL }}` instead,
replace that link with `{{ .ConfirmationURL }}`; otherwise it bypasses the
requested callback and uses the Site URL fallback.

`Linking.createURL("callback")` selects the URL for the current runtime. A
development or production build uses `cardwallet://callback`. Expo Go uses its
current development host and includes the `/--/callback` route. With the Expo
tunnel, SDK 58 generates an `exps://<tunnel-host>/--/callback` URL. Add this
pattern to **Additional Redirect URLs** for Expo Go tunnel testing:

```text
exps://**/--/callback
```

For Expo Go on a non-secure LAN connection, also allow:

```text
exp://**/--/callback
```

These Expo Go hosts are temporary and can change between sessions. A stable
`cardwallet://callback` URL requires a development or production build. Set
the Supabase **Site URL** to a real stable fallback rather than
`http://localhost:3000`; an unallowed `emailRedirectTo` falls back to this
setting.

The reset screen only updates a password after the app receives and validates a
recovery session. A successful recovery-email request does not mean that the
password has changed. Test confirmation and recovery with a real inbox and the
configured Supabase project before treating either flow as end-to-end verified.

## Session storage

Native Supabase sessions and PKCE values use Expo SecureStore. The adapter
stores payloads in bounded encrypted chunks and publishes a manifest only
after all chunks are written, avoiding truncation on platforms that reject
large keychain values. On web, Supabase's session is stored in browser
`localStorage` because SecureStore is native-only; JavaScript executing in that
origin can access it, so web storage does not provide the same protection as
native SecureStore.

## Signup fields

Signup asks for full name, email and password. The name is stored as Supabase
Auth user metadata (`full_name`). The design's phone number field, Terms and
Privacy Policy checkbox and Face ID panel are intentionally not implemented:
sign-in is email/password only for now, with Google sign-in planned next.

## Database migrations

Schema changes live in `supabase/migrations/` as SQL files, applied in name
order:

1. `20261213080000_create_profiles.sql`: the `profiles` table (one row per
   user, protected by Row Level Security), a trigger that adds the row at
   sign-up, and a backfill for existing users.
2. `20261213090000_create_vaults.sql`: the `vaults` table (one per user, only
   encrypted key material, protected by Row Level Security).
3. `20261213100000_create_payment_cards.sql`: the `payment_cards` table (card
   metadata plus the encrypted number, CVV, expiry and name on card; Row Level
   Security).
4. `20261213110000_create_bin_cache.sql`: BIN issuer metadata, readable by
   signed-in users and writable only by the Edge Function service role.

Apply a migration in one of two ways:

1. **Dashboard (simplest):** open **SQL Editor** in the Supabase dashboard,
   paste each file's contents (in order) and run it once.
2. **Supabase CLI:** if the local CLI project is not initialized, first run
   `npx supabase init`; then run `npx supabase login`,
   `npx supabase link --project-ref <your-project-ref>`, and
   `npx supabase db push`.

Check it worked (SQL Editor): every user should have a profile row.

```sql
select count(*) as users,
       (select count(*) from public.profiles) as profiles
from auth.users;
```

## BIN lookup

The app sends only the card number's first 6–8 digits to the `bin-lookup` Edge
Function. The function checks `bin_cache` and otherwise queries binlist.net;
the default provider needs no API key. Never add a service-role key to app
configuration.

This repository currently has no Supabase CLI config (`config.toml` or
`config.jsonc`). Before the first CLI use, initialize it once with
`npx supabase init`.

1. Apply `supabase/migrations/20261213110000_create_bin_cache.sql` in the
   Supabase SQL Editor.
2. Run `npx supabase login`.
3. Run `npx supabase link --project-ref <project-ref>`. The project ref is the
   subdomain in `EXPO_PUBLIC_SUPABASE_URL`.
4. Deploy with `npx supabase functions deploy bin-lookup`.
5. Optional for a future paid BIN provider: set its key as a Supabase secret
   with `npx supabase secrets set BIN_API_KEY=…`. Do not put the key in the app.

## Development build

The app includes `expo-dev-client` and native libraries (crypto), so it runs as its
own Android app (package `com.amantrivedi.cardwallet`) instead of inside Expo Go.

**Build it in the cloud with EAS** (local Windows builds fail on the 260-character
path limit):

1. Once: `npx eas-cli@latest login`.
2. `npx eas-cli@latest build --profile development --platform android`
   (EAS project `@amantrivedi1/card-wallet`; Supabase values come from EAS
   environment variables, not `.env`).
3. With the emulator running: `npx eas-cli@latest build:run --platform android --latest`
   installs it.

**Daily development:** `npx expo start --dev-client`, then open Card Wallet on the
emulator and pick the server (`adb reverse tcp:8081 tcp:8081` lets the emulator
use `http://localhost:8081`). Code changes reload instantly.

**Rebuild only** after adding a library with native code, changing native settings
in `app.json` (name, icon, splash, package, permissions, scheme), or upgrading the
Expo SDK. Deep links use the `cardwallet://callback` scheme in this build.
