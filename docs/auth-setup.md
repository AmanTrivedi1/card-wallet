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

Signup stores the supplied name and optional `+91` phone number as Supabase
Auth user metadata. The phone number is not verified and is not used to sign
in. The design includes Terms and Privacy Policy labels, but no legal-page
destinations were supplied; those labels remain non-navigable until official
URLs are provided. Consent is not selected by default. The Login screen's Face
ID panel is visual-only; biometric enrollment and authentication are not
configured.
