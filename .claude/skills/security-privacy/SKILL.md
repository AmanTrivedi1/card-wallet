---
name: security-privacy
description: Card Wallet security and privacy rules. Use when touching card data, the vault, encryption, authentication, sessions, sign-out, biometrics, secure storage, clipboard, sensitive screens, logs, notifications, deep links, WebView, permissions, file or PDF import, environment variables, or anything that shares or stores personal or financial data, and for security reviews.
---

# Security and privacy

**Covers:** secrets, encryption, sessions, sensitive screens, input and data minimisation in the app.
**Elsewhere:** grants, RLS and Edge Functions in [supabase-backend](../supabase-backend/SKILL.md). The mandatory baseline in [AGENTS.md](../../../AGENTS.md#always-active-security-rules) applies even when this skill is not loaded. Key model and storage table in the [architecture guide](../../../docs/architecture/architecture.md#8-security-architecture--critical).

## Must

### Card and vault data

- Card number, CVV, expiry and name on card exist outside memory only inside the encrypted payload. Last four digits, network, bank, card name, card picture, due day and the last paid due date are the only readable fields.
- Never collect or store PINs, OTPs, track data or net-banking passwords.
- Storing the CVV is a known, accepted risk for private use. Do not extend it, and flag it before any wider distribution.
- Keep secrets inside the vault boundary. Reuse `vault/security/vault-crypto.ts`: AES-256-GCM with a fresh nonce, Argon2id and HKDF. Never write cryptography yourself.
- Never silently change key derivation, nonce handling or stored formats. Plan backwards-compatible reads and migration first. New readers must open old data, and installed older apps must survive new data.
- When saved data cannot be decrypted, stop. Never treat it as empty and save over it.
- Never send the passphrase, recovery key or plain vault key to the server, or derive the vault key from the login password.

### Sessions and locking

- A signed-in user is not an unlocked vault. Gate private work on both.
- Sessions live in SecureStore through `lib/auth-storage.ts`. The vault key lives in memory, with an optional copy behind biometrics.
- On sign-out clear sensitive caches, cancel scheduled reminders, lock the vault and forget the biometric key. Sign-out covers this device and must work offline.
- Preserve the five-minute background lock, the 30-second reveal, blur and background masking, and clipboard cleanup.

### Screens and clipboard

- Use `FormScreen sensitive` on sensitive forms and `useSensitiveScreen()` or `ScreenCaptureGuard` on other sensitive screens.
- Copy secrets only through `copySensitiveText` in `lib/clipboard.ts`. Never read the clipboard without a tap.

### Exposure

- Never expose full card numbers, CVVs, passwords, tokens, recovery keys, raw NFC responses or statement contents in logs, analytics, errors, screenshots, URLs, route parameters, query keys, notifications or fixtures.
- Log only safe stages and error categories.
- Show safe messages. Never show raw backend errors.
- Minimize collection and retention. Bank lookup sends only the first 6–8 digits.
- When the app saves, reads or sends something new, update `website/privacy.html` in the same change. It is public, and Google requires it to be true.

### Input, files and links

- Request only the permissions a user-initiated feature needs. Explain access and provide a fallback.
- Validate imported files. Limit size and processing time, handle malformed or duplicate input, and delete temporary copies.
- Treat deep links, QR codes, NFC data and clipboard text as untrusted. Parse them strictly, as `parseAuthLink` and `parseInviteLink` do.
- Keep the PDF `WebView` offline and locked to its own page. Never load remote content into a WebView.
- Open downloads only from the hosts in `releases/utils/download-url.ts`.

### Configuration

- Client configuration and bundled assets are readable by anyone. Put only public values in `EXPO_PUBLIC_*`. Service-role and `sb_secret_` keys stay on the server.
- Never commit `.env`, signing material, real statements or `docs/prompts/`. Use placeholders in samples and synthetic data in tests, such as the Visa test number `4111 1111 1111 1111`.

## Prefer

- Collecting nothing over protecting something.
- Failing closed: an unknown state hides data and offers a retry.
- Asking for an independent security review before distribution beyond the current users.

## Avoid

| Anti-pattern                                               | Why                                |
| ---------------------------------------------------------- | ---------------------------------- |
| `catch { return EMPTY }` before a save                     | The next save erases everything    |
| Decrypted values in the query or mutation cache            | They outlive the screen            |
| `Stack.Protected` or a hidden button as access control     | Only the server can enforce access |
| `console.log(error)` in card, vault, NFC or statement code | Errors can carry secrets           |

```ts
// Reading may fall back. Writing must not.
const current = saved ? decryptMerchantPreferences(vaultKey, saved) : NO_PREFERENCES; // throws
```

**Examples to follow:** `vault/security/`, `lib/clipboard.ts`, `cards/services/cards.service.ts`, `statements/hooks/use-statement-file.ts`.

## Verify

- [ ] Searched the diff for secrets, card data, tokens and new logging.
- [ ] Locked, signed-out and switched-account cases show and keep nothing.
- [ ] Old encrypted data still opens, and tampered or wrong-key data is refused, with a test.
- [ ] New sensitive screens block capture, and new secrets are masked by default.
- [ ] New permissions, data sent to third parties or stored fields were approved and documented.
