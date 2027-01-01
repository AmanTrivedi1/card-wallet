# Analytics feature plan

Turn credit card statements into monthly spending analytics. Extract and review
on the phone. Save encrypted results to Supabase only after confirmation.
Never upload the PDF itself. The user keeps the original file.

This plan breaks the feature into **tiny steps**. Each step is small enough to read
in one sitting, has a pass condition and leaves the app working. Add focused
tests for behavior and use device checks for native interactions. Build steps in
order and do not start a step until the previous one passes lint, typecheck and tests.

---

## 1. Goals and non-goals

**Goals**

- Import a password-protected statement PDF (manual first, Gmail later).
- Read the statement period, due date, card last 4 digits and transactions.
- Save statements encrypted with the vault key, one per card per period.
- Show past statements and monthly insights (total spend, categories, merchants).

**Non-goals (for now)**

- No server-side PDF processing.
- No AI or third-party extraction services.
- No bank account (savings) statements, credit cards only.
- No scanned or image-only PDFs.

---

## 2. Key decisions

| Topic                | Decision                                                                    | Why                                                                                |
| -------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Where PDFs are read  | On the phone                                                                | Keeps the end-to-end encryption promise. Statements are small.                     |
| PDF engine           | Candidate local `pdfjs-dist` bundle in `react-native-webview`               | Verify password support and responsiveness in Phase 2 and row accuracy in Phase 3. |
| Picking a file       | `expo-document-picker` + `expo-file-system`                                 | Official Expo modules.                                                             |
| Parsing              | One generic parser with a shared list of label wording; no per-bank parsers | Most Indian statements share a layout. Totals checks catch misreads.               |
| Money                | Integer paise (`amountPaise: 129900`) with `direction: "debit" \| "credit"` | No floating point errors. Refunds and payments stay separate.                      |
| Storage              | Supabase tables with RLS. Sensitive fields AES-256-GCM encrypted            | Same vault boundary as card secrets. Survives reinstall.                           |
| Duplicate protection | Keyed fingerprint of the PDF + unique `(card_id, period_end)`               | Same statement can never be saved twice.                                           |
| Charts               | Bars and a donut chart using existing `react-native-svg`                    | Include text equivalents.                                                          |
| Gmail (phase 9)      | Google read access on the phone, separate from Supabase login               | Emails never reach our server.                                                     |
| Background checks    | About once a day, for new message IDs only                                  | Check again on foreground. Unlock, review and save in the foreground only.         |

**Phase 1 native dependencies** for the first compatible Android build

- `react-native-webview`
- `expo-document-picker`
- `expo-file-system`

Check existing native modules before adding packages. Aim to group changes into
one manual-import APK and a later Gmail APK. Confirm runtime compatibility first.
Use EAS cloud builds when authorized. A development build is for testing.
Distribute a compatible preview build separately when ready.

**Offline scope.** A locally available PDF must unlock, extract and preview with
network access disabled in an already unlocked session. Gmail, server duplicate
checks and Supabase writes require connectivity. Cached views are limited to
the current session. Persistent offline history and a durable save queue are deferred.

---

## 3. Big picture

```mermaid
flowchart LR
    subgraph Phone["Phone / unlocked session"]
        K[Decrypt settings for selected card]
        A[Pick PDF or open Gmail candidate] --> B[Check file and unlock if needed]
        B --> C[Extract text and layout locally]
        C --> D[Bank parser<br/>e.g. Axis]
        D --> E[Validate<br/>card, period, totals]
        E --> F[Preview screen<br/>user confirms]
        F --> G[Encrypt with<br/>vault key]
        H[Decrypt while unlocked] --> I[Analytics and history]
    end

    subgraph Supabase["Supabase / owner-only metadata and encrypted payloads"]
        S1[(card_statement_settings)]
        S2[(statements)]
    end

    G --> S2
    S2 --> H
    G -. optional encrypted settings .-> S1
    S1 -. encrypted settings .-> K
    K --> B
```

---

## 4. Folder structure

New code follows the existing feature layout. Two features keep ownership clear:
**statements** owns importing and storing, **analytics** owns calculations and charts.

```text
src/
├── app/(app)/
│   ├── statements/
│   │   ├── import.tsx              # pick + unlock + preview
│   │   └── [statementId].tsx       # one statement's transactions
│   ├── (tabs)/analytics.tsx        # first use and dashboard
│   └── analytics/
│       ├── cards/[cardId].tsx     # individual spending
│       ├── breakdown.tsx          # categories and merchants
│       └── transactions.tsx       # searchable history
├── features/
│   ├── statements/
│   │   ├── components/             # import sheet, preview list, statement row
│   │   ├── hooks/                  # use-statement-import, use-statements
│   │   ├── pdf/                    # WebView host + pdf.js bridge
│   │   ├── parsing/                # generic parser: labels, summary, rows
│   │   ├── services/               # statements.service.ts (Supabase)
│   │   ├── utils/                  # money, dates, fingerprint, validation
│   │   ├── statements.types.ts
│   │   ├── statements.schemas.ts
│   │   ├── statements.constants.ts
│   │   ├── statements.messages.ts
│   │   └── __tests__/              # mirrors the folders above
│   └── analytics/
│       ├── components/             # spend bars, category list, month switcher
│       ├── hooks/                  # use-analytics
│       ├── utils/                  # pure aggregation functions
│       ├── analytics.types.ts
│       ├── analytics.messages.ts
│       └── __tests__/
supabase/migrations/
    ├── <timestamp>_create_statements.sql
    └── <timestamp>_create_merchant_preferences.sql
```

---

## 5. Data model

```mermaid
erDiagram
    PAYMENT_CARDS ||--o| CARD_STATEMENT_SETTINGS : "has"
    PAYMENT_CARDS ||--o{ STATEMENTS : "has"
    USERS ||--o| MERCHANT_PREFERENCES : "owns"

    MERCHANT_PREFERENCES {
        uuid user_id PK
        text encrypted_payload "normalized merchant to category overrides"
        text payload_nonce
        int key_version
        int schema_version
        int revision
    }

    CARD_STATEMENT_SETTINGS {
        uuid card_id PK
        uuid user_id
        text bank_id "e.g. axis"
        text encrypted_payload "password, sender hint"
        text payload_nonce
        int statement_day "learned, e.g. 7"
        int key_version
        int schema_version
    }

    STATEMENTS {
        uuid id PK
        uuid user_id
        uuid card_id
        date period_start
        date period_end
        date due_date
        text fingerprint "keyed hash, unique per user"
        text encrypted_payload "totals + transactions"
        text payload_nonce
        int key_version
        int schema_version
        int revision
        timestamptz created_at
    }
```

**Readable vs encrypted**

| Readable (needed for lists and duplicate checks)                                                                | Encrypted inside `encrypted_payload`                                                                   |
| --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| owner and card IDs, bank ID, statement day, period dates, due date, fingerprint, versions, nonce and timestamps | optional statement password, sender hint, generation date, totals, transactions and merchant overrides |

- Store one active statement per card and period end. Enforce unique
  `(user_id, fingerprint)` and `(card_id, period_end)`. Reference the matching
  `(user_id, id)` pair on `payment_cards` from both child tables. Add the parent
  unique constraint in the migration. Deny access to other owners through RLS.
- Use the existing vault crypto and a fresh nonce per encrypted write. Derive a
  separate fingerprint key with a fixed purpose label. Keep decrypted data out
  of persistent storage. Query caches hold only encrypted rows. Decrypt in memory
  while unlocked and clear decrypted values on lock, logout or account change.
  Detect stale edits with revision checks.
- Save the statement independently of optional password storage. If remembering
  fails, report that separately and retry only the settings write.

**Transaction shape (inside the encrypted payload)**

```ts
type StatementTransaction = {
  id: string; // unique within the imported statement, including identical rows
  date: string; // transaction date, ISO yyyy-mm-dd
  postedDate?: string; // retain separately if available
  description: string; // "DECATHLON SPORTS INDIA P,BANGALORE"
  amountPaise: number; // unsigned, safe integer in billed INR
  direction: "debit" | "credit";
  kind:
    | "purchase"
    | "refund"
    | "payment"
    | "fee"
    | "emi"
    | "cashback"
    | "interest"
    | "tax"
    | "reversal"
    | "unknown";
  category: string; // from bank or rules, user can change
};
```

---

## 6. Import job states

Both entry points use the same foreground import. Gmail discovery alone never
starts decryption. Only transient network failures qualify for bounded retries.

```mermaid
stateDiagram-v2
    [*] --> picked
    picked --> checkingFile
    checkingFile --> failed: invalid or oversized
    checkingFile --> unlocking
    unlocking --> needsPassword: wrong or missing password
    needsPassword --> unlocking: user enters password
    unlocking --> extracting
    extracting --> parsing
    extracting --> failed: damaged, timeout or page limit
    parsing --> unsupported: unknown bank or layout
    parsing --> validating
    validating --> chooseCard: ambiguous
    chooseCard --> validating: user selects eligible card
    validating --> mismatch: wrong card or unreconciled totals
    validating --> duplicate: known identical file
    validating --> preview
    preview --> checkingExisting: user confirms online
    checkingExisting --> duplicate: identical file
    checkingExisting --> confirmReplacement: same period with changed data
    confirmReplacement --> saving: user approves
    confirmReplacement --> cancelled: keep original
    checkingExisting --> saving: new period
    checkingExisting --> preview: offline
    preview --> cancelled
    saving --> duplicate: concurrent identical insert
    saving --> preview: changed revision requires review
    saving --> failed: permanent error
    saving --> saved
    saving --> retrying: network error
    retrying --> saving: backoff 2s, 10s, 30s
    retrying --> failed: max attempts
    saved --> [*]
    cancelled --> [*]
    unsupported --> [*]
    mismatch --> [*]
    duplicate --> [*]
    failed --> [*]
```

**Limits:** reject files over 20 MB or 50 pages, stop extraction after 30 seconds,
process one statement at a time. Bound extracted text and message size. Reject
malformed sequences. Keep the preview available offline only while unlocked.

**Applies to every active state.** On cancel, exit, vault lock, logout or account
change, stop retries, discard pending results, destroy the extractor and remove
app-owned temporary copies. Never delete the source document. Clean stale copies
after a crash. Block new work while backgrounded. Recheck the vault session and
owner after asynchronous work and before saving. If a write may already have
succeeded, reconcile with the server on the next authorized attempt.

---

## 7. Roadmap

```mermaid
flowchart TD
    P1[Phase 1<br/>Pick a PDF]
    P1 --> P2[Phase 2<br/>Unlock and read text]
    P2 --> P3[Phase 3<br/>Statement parser]
    P3 --> P4[Phase 4<br/>Save encrypted]
    P4 --> P5[Phase 5<br/>Statement history]
    P5 --> P6[Phase 6<br/>Categories]
    P6 --> P7[Phase 7<br/>Analytics tab]
    P7 --> P8[Phase 8<br/>More banks]
    P8 --> P9[Phase 9<br/>Gmail auto fetch]

    P5 -.-> R1[First usable release]
    P7 -.-> R2[Analytics release]
```

---

## 8. Step-by-step breakdown

Each step has its own pass condition. Build and test one step at a time in the app.
Keep automated fixtures synthetic and under the matching `__tests__/` folder.
For manual device checks, use a user-selected local PDF only with permission.
Keep it outside the repository. Never copy real data into logs, screenshots or fixtures.

### Phase 1 — Pick a PDF

| Step | What                                                                                                   | Files                                                      | Done when                                                                                                                                                                                                                     |
| ---- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.1  | Declare Document Picker, File System and WebView as direct dependencies via Expo. Defer PDF.js to 2.1. | `package.json`, `package-lock.json`                        | SDK versions and Android autolinking verified. Lint, typecheck and tests pass. A compatible EAS development APK opens on the emulator and existing navigation works.                                                          |
| 1.2  | Types, constants and messages for statements                                                           | `statements.types.ts`, `.constants.ts`, `.messages.ts`     | Typecheck passes                                                                                                                                                                                                              |
| 1.3  | `pickStatementFile()` returns `{ uri, name, sizeBytes }` or `null` on cancel                           | `statements/utils/statement-file.ts`                       | Cancel and size limit tested                                                                                                                                                                                                  |
| 1.4  | Empty import route with an "Import statement" button on card details                                   | `app/(app)/statements/import.tsx`, `card-details-view.tsx` | Button opens picker, chosen file name shows                                                                                                                                                                                   |
| 1.5  | Validate actual bytes and size before extraction                                                       | `statements/utils/validate-pdf.ts`                         | Handle missing metadata, unreadable URIs, renamed files and empty input. Enforce 20 MB while reading even without reported size. Test on Android with valid and rejected files. Confirm structure with the engine in Phase 2. |

### Phase 2 — Unlock and read text

| Step | What                                                                                                                                        | Files                                                           | Done when                                                                                                                                                                |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2.1  | Install and bundle PDF.js and its worker locally in the app                                                                                 | `scripts/pdf-host/` built by `npm run build:pdf-host`           | Test offline on Android with pinned dependencies. No remote assets, network requests, unexpected navigation or PDF scripts.                                              |
| 2.2  | Validate messages in both directions and scope them to the active job                                                                       | `statements/pdf/pdf-bridge.ts`                                  | Zod guards reject invalid, oversized or stale events. Include progress, password requests, cancel, success and error.                                                    |
| 2.3  | Return ordered page text with layout information                                                                                            | `statements/pdf/pdf-extractor-host.tsx`, `use-pdf-extractor.ts` | Text and positions survive multi-page extraction. Corrupt and image-only documents get distinct messages.                                                                |
| 2.4  | Password support: `needsPassword` and `wrongPassword` results                                                                               | same                                                            | Test unlocked and locked PDFs offline. Retry a wrong password successfully on a physical Android device.                                                                 |
| 2.5  | Timeout, page limit and cleanup                                                                                                             | same                                                            | Check 30 s timeout and 50-page limit. Record elapsed time and memory for small and near-limit files. Verify responsive cancellation and cleanup across repeated imports. |
| 2.6  | `useStatementImport` hook: picked → unlocking → extracting                                                                                  | `statements/hooks/use-statement-import.ts`                      | Screen shows progress and page count                                                                                                                                     |
| 2.7  | Show sensitive password sheet and optional Remember in my vault, mockup [15](../design/15%20Analytics%20%E2%80%94%20unlock%20statement.png) | `statements/components/statement-password-sheet.tsx`            | Default unchecked. Retry or cancel without logging the password. Skip for open PDFs. Show filename only until the card is known.                                         |
| 2.8  | Bind import lifetime to the current vault session                                                                                           | `use-statement-import.ts`                                       | Cancel mid-read, lock, sign out and switch accounts. No retained plaintext, stale callbacks, leaked temp copies or cross-account saves.                                  |

### Phase 3 — Generic statement parser

| Step | What                                                                                           | Files                                                 | Done when                                                                                                                                                                                                         |
| ---- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3.1  | Money and date helpers: `"1,299.00"` → `129900`, `"08/11/2026"` → `"2026-11-08"`               | `statements/utils/money.ts`, `statement-date.ts`      | Edge cases tested (commas, zero, bad input)                                                                                                                                                                       |
| 3.2  | Group positioned text into lines                                                               | `statements/parsing/text-lines.ts`                    | Reading order holds across pages.                                                                                                                                                                                 |
| 3.3  | Read summary facts by shared label wording: card, statement and due dates, totals, balance row | `parsing/statement-labels.ts`, `statement-summary.ts` | Column-style and inline-style synthetic layouts pass.                                                                                                                                                             |
| 3.4  | Read rows: a date at the start, an amount with optional Dr/Cr or minus at the end              | `parsing/statement-rows.ts`                           | Purchases, refunds and payments are distinct. Repeated purchases are kept.                                                                                                                                        |
| 3.5  | One entry point that never throws                                                              | `parsing/parse-statement.ts`                          | Unexpected input returns `failed`; non-statements return `missingDetails`.                                                                                                                                        |
| 3.6  | Reassemble wrapped descriptions and cross-page tables                                          | `statement-rows.ts`                                   | Repeated headers, footers and carried balances never create or drop transactions. Compare each row to expected dates, descriptions, amounts and debit or credit columns across page breaks. Flag incomplete rows. |
| 3.7  | Classify EMI instalments, conversions, reversals, cashback, interest, fees and GST             | `utils/classify-transaction.ts`                       | Synthetic examples distinguish purchases from financing and adjustments. Unknown entries remain visible.                                                                                                          |
| 3.8  | Reconcile the full billing ledger                                                              | `statements/utils/reconcile-statement.ts`             | Opening balance plus debits minus credits matches closing balance in paise when supplied. Verify available counts and subtotals. Block unexplained gaps and unsupported currencies.                               |

### Phase 4 — Review and save encrypted statements

Implement the per-statement net spend calculation here using the Phase 7
spending rules. Reuse it for history and analytics so the preview and dashboard
agree. Keep the original bank totals separate from the app's net spend metric.

| Step | What                                                                                                           | Files                                            | Done when                                                                                                                                                                                                                                                                         |
| ---- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4.1  | Create statements and settings tables with ownership, uniqueness and RLS                                       | `supabase/migrations/<ts>_create_statements.sql` | Test owner CRUD, anonymous denial, cross-account reads and writes, forged card links and ownership changes.                                                                                                                                                                       |
| 4.2  | Validate issuer, credit card, last four, dates and reconciled totals                                           | `statements/utils/validate-statement.ts`         | No match offers card selection or adding a card. Multiple matches require explicit choice. A shifted due day is a warning. Never auto-link by last four alone. Accept transactions dated shortly before the period start (late postings). Flag only dates far outside the period. |
| 4.3  | Fingerprint the original PDF bytes with a purpose-specific keyed hash                                          | `statements/utils/statement-fingerprint.ts`      | Stable across authorized devices for the same vault, different across accounts.                                                                                                                                                                                                   |
| 4.4  | Service: encrypt and insert, list, delete. Reuse vault crypto                                                  | `statements/services/statements.service.ts`      | Duplicate insert returns `duplicate`, not an error                                                                                                                                                                                                                                |
| 4.5  | Manage optional encrypted passwords per card                                                                   | `card_statement_settings` and card details       | Only remember after opt-in and successful import. Support change, forget and wrong-password recovery. Never try passwords from unrelated cards.                                                                                                                                   |
| 4.6  | Review the statement before saving, mockup [16](../design/16%20Analytics%20%E2%80%94%20review%20statement.png) | `statements/components/statement-preview.tsx`    | Show card, period, purchases, refunds, net spend, warnings and all rows on demand. Confirm or cancel. No server save without confirmation.                                                                                                                                        |
| 4.7  | Retry transient save failures after about 2, 10 and 30 seconds while the screen is open, then offer Retry      | `use-statement-import.ts`                        | Use fake timers. Stop on cancel, lock or leaving the screen. Recheck server state after ambiguous timeouts. No repeated inserts or retry of permission errors.                                                                                                                    |
| 4.8  | Handle corrected statements and overlaps                                                                       | `statements.service.ts` and `ConfirmSheet`       | Identical PDF is a no-op. Compare changed rows and totals for the same period. Explicit replacement is atomic and revision-checked. Cancel or failure preserves the original. Warn about lost row edits. Block unresolved overlapping periods on the same card.                   |
| 4.9  | Verify a complete import on device                                                                             | Manual flow from card details                    | Review offline, reconnect, confirm once and verify only encrypted sensitive fields are saved. No user release yet.                                                                                                                                                                |

### Phase 5 — Statement history and first usable release

| Step | What                                                  | Files                                             | Done when                                                                                                                                                      |
| ---- | ----------------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5.1  | `useStatements(cardId)` query, keyed by user and card | `statements/hooks/use-statements.ts`              | Cleared on logout and lock                                                                                                                                     |
| 5.2  | Statement list on card details, newest first          | `statements/components/statement-row.tsx`         | Empty and loading states                                                                                                                                       |
| 5.3  | Statement detail route with its transactions          | `app/(app)/statements/[statementId].tsx`          | Sensitive screen, back navigation works                                                                                                                        |
| 5.4  | Delete a statement with `ConfirmSheet`                | reuse `confirm-sheet.tsx`                         | List refreshes after delete                                                                                                                                    |
| 5.5  | Define card removal and retention                     | Card removal confirmation and FK cascade from 4.1 | Warn that removal also deletes linked statements and saved passwords. Cancel preserves all. Deleting one statement keeps the card and its settings.            |
| 5.6  | Verify first usable release                           | Manual Axis import through history                | After reopen and unlock, list, inspect, replace and delete a statement. Verify failed saves, cancellation, account isolation and cache invalidation on device. |

### Phase 6 — Categories

| Step | What                                                                                      | Files                                                                  | Done when                                                                                                                                                 |
| ---- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 6.1  | Map bank categories to app categories including Dining, Shopping, Travel, Bills and Other | `statements/utils/categories.ts`                                       | Unknown categories map to Other. Keep transaction kind independent of category.                                                                           |
| 6.2  | Merchant keyword rules (`SWIGGY` → Dining)                                                | same                                                                   | Rules tested, bank category used as fallback                                                                                                              |
| 6.3  | Persist an encrypted merchant preference map per user                                     | `supabase/migrations/<ts>_create_merchant_preferences.sql` and service | RLS denies other accounts. Edits survive reinstall after sync and unlock. Detect stale revisions.                                                         |
| 6.4  | Offer a category correction and optional merchant rule                                    | `statements/hooks/use-category-override.ts`                            | A one-off edit affects only that row. Priority is row edit, remembered merchant, keyword, bank, Other. Allow resetting rules and refresh affected totals. |

### Phase 7 — Analytics tab and release

**Spending rules for the first release**

- Show net purchases in INR. Subtract purchase refunds and linked reversals on
  the date they appear. Exclude card repayments, cashback, fees, GST and interest
  from that metric. Display these separately and include them in balance checks.
- Count the original purchase once for EMIs. Exclude financing entries and
  repayments. If the original purchase was reversed, count only identified
  instalment principal. Flag unclear conversions for review before counting.
- Use the billed INR amount for foreign purchases. Never mix currencies.
  Mark unknown kinds as unclassified and flag incomplete analytics until resolved.
- Example: ₹25,100 of purchases less ₹500 of refunds gives ₹24,600 net spend,
  regardless of card payments. Adding another card with ₹18,200 gives ₹42,800.
- Distinguish missing coverage, partial coverage and a complete zero-spend
  month. Compare only complete months with the same card selection and a
  positive baseline. Label statement periods with both dates.

| Step | What                                                                                                               | Files                                                                     | Done when                                                                                                                                                                       |
| ---- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 7.1  | Compute net spend, category totals, top merchants and comparisons                                                  | `analytics/utils/aggregate.ts`                                            | Apply the spending rules above. Card and category subtotals reconcile to the same dataset.                                                                                      |
| 7.2  | Default to calendar months and offer statement-period filtering                                                    | `analytics/utils/period.ts`                                               | Use transaction dates across all overlapping statements. For a single card offer exact statement dates. Cover year boundaries and incomplete coverage.                          |
| 7.3  | Load the selected range and aggregate during unlock                                                                | `analytics/hooks/use-analytics.ts`                                        | Reuse owner-scoped encrypted data from the current session. Clear derived values on lock or account change. Refresh after edits, imports, replacements and deletions.           |
| 7.4  | Add Analytics between Bills and Profile, mockup [14](../design/14%20Analytics%20%E2%80%94%20getting%20started.png) | `(tabs)/analytics.tsx`, `(tabs)/_layout.tsx` and `navigation.messages.ts` | Empty view opens the existing import flow. Hide Connect Gmail until Phase 9. Keep card details as another entry.                                                                |
| 7.5  | Build dashboard and six-month comparison, mockup [17](../design/17%20Analytics%20%E2%80%94%20dashboard.png)        | `analytics/components/spending-summary.tsx`                               | Month selector, total, prior-month change, six labeled bars and add button work. No misleading percentage for zero or missing baselines.                                        |
| 7.6  | List card totals and top categories, mockup [17](../design/17%20Analytics%20%E2%80%94%20dashboard.png)             | `analytics/components/card-spending-list.tsx`                             | Saved credit cards open individually. Distinguish a missing statement from zero spend.                                                                                          |
| 7.7  | Show individual card analytics, mockup [18](../design/18%20Analytics%20%E2%80%94%20card%20spending.png)            | `analytics/cards/[cardId].tsx`                                            | Month selector, network logo, masked card, net spend, count, category bars and recent transactions use one card filter.                                                         |
| 7.8  | Add category and merchant breakdown, mockup [19](../design/19%20Analytics%20%E2%80%94%20spending%20breakdown.png)  | `analytics/breakdown.tsx`                                                 | All-card or one-card filter. SVG donut with labeled values and shares, merchant ranking and tap-through. Use a signed list when negative or zero totals make shares misleading. |
| 7.9  | Build searchable transaction history, mockup [20](../design/20%20Analytics%20%E2%80%94%20transactions.png)         | `analytics/transactions.tsx`                                              | Group by date, search merchants, filter by month, card and category. Preserve originating filters and show refunds distinctly. Reuse rows in preview and history.               |
| 7.10 | Check missing months, incomplete imports, refunds and zero spending                                                | Dashboard and detail screens                                              | Label partial data, show a retry or import action and keep unavailable months distinct from zero. No misleading comparisons or division by zero.                                |
| 7.11 | Verify the analytics release                                                                                       | Mockups 14 through 20                                                     | Test light, dark, custom accent, accessible charts and large text. Confirm all entry points agree on totals after switching cards, months and accounts.                         |

### Phase 8 — Wider bank coverage

No per-bank code. Test statements from more banks and add any label wording they use to `statement-labels.ts`.
Suggested order: SBI Card, ICICI, HDFC, RBL, IndusInd, American Express.

| Step | What                                       | Files                         | Done when                                                                       |
| ---- | ------------------------------------------ | ----------------------------- | ------------------------------------------------------------------------------- |
| 8.1  | Build representative synthetic samples     | Parser fixtures               | Expected totals, row kinds, wrapped descriptions and variations are documented. |
| 8.2  | Add missing label wording or a date format | `parsing/statement-labels.ts` | The bank's fixture reconciles and every earlier fixture still passes.           |
| 8.3  | Verify end to end                          | Import, history and analytics | Totals match fixtures, duplicates are blocked and all earlier bank tests pass.  |

### Phase 9 — New statements from Gmail

Agreed on 2027-01-02. After a person connects Gmail, the phone looks for **new** statement emails only,
starting from the day they connect. Older statements stay a manual PDF import.

- The phone reads Gmail directly. Emails, PDFs and Google access never reach Supabase. No migration is needed.
- A found statement waits until the person taps Add. Then its PDF enters the same import as a picked file,
  with the same password, checks, review and save. Nothing is saved without a tap.
- Only the message ID, sender and date of a found email are kept, on the phone, for the signed-in user.
  Disconnect and logout remove them.
- Google access uses [`AuthorizationClient`](https://developer.android.com/identity/authorization) in a small
  local module, because Google no longer accepts custom URL schemes on Android. Access tokens stay in memory.
- The Google project stays unverified, which is
  [allowed for fewer than 100 people known to the owner](https://support.google.com/cloud/answer/13464323).
  They see an "unverified app" warning once.

**9A — Prove it works.** One development build, no finished screens.

| Step | What                                                                                     | Files                                  |
| ---- | ---------------------------------------------------------------------------------------- | -------------------------------------- |
| 9A.1 | The user creates the Google project, consent screen and Android client                   | None. Steps are given in chat          |
| 9A.2 | Local module: ask for read access, get a token without a prompt later, revoke            | `modules/google-access/`               |
| 9A.3 | Search for bank emails with a PDF and download one attachment                            | `statements/services/gmail.service.ts` |
| 9A.4 | Add `expo-background-task` and `expo-task-manager`. Remove the unused `expo-web-browser` | `package.json`, `app.json`             |

Done on 2027-01-02 in the 1.2.0 development build. Google access worked, a second token came without a prompt,
the search found only credit card statements from four banks, and one PDF downloaded and passed the file check.
While the Google project is in testing, only listed test users can connect, for 7 days at a time. Publishing it
needs a home page and a privacy policy.

**9B — Connect and disconnect.** Built on 2027-01-02. The saved connection is in `lib/gmail-connection.ts`, so
logout can clear it, and a found email is counted but not listed until 9C.

| Step | What                                                                              | Files                                           |
| ---- | --------------------------------------------------------------------------------- | ----------------------------------------------- |
| 9B.1 | Keep the connected account, start date, last check and found emails for each user | `lib/gmail-connection.ts`                       |
| 9B.2 | Connect, check now, disconnect and reconnect                                      | `statements/hooks/use-gmail.ts`                 |
| 9B.3 | Connect Gmail and Email statements screens, with the Disconnect sheet             | `app/(app)/statements/connect.tsx`, `email.tsx` |
| 9B.4 | Ways in from Analytics and Profile. Clear everything at logout                    | Existing files                                  |

**9C — Add a found statement.** 9C.1 to 9C.3 were built on 2027-01-02 and tested with a real Axis statement.
9C.4 was built the same day and tested with a synthetic PDF.
IndusInd opens but its transactions can't be read yet; that belongs to Phase 8.

| Step | What                                                                                                       | Files                                                                                 |
| ---- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| 9C.1 | Show found statements in Email statements, with Add and Hide, and their number on a mail icon in Analytics | `statements/components/found-statements.tsx`, `found-statements-button.tsx`           |
| 9C.2 | Let the import start from a found email instead of the file picker                                         | `use-statement-import.ts`, `use-statement-file.ts`, `statement-file.ts`, `import.tsx` |
| 9C.3 | Remove it from the list once saved, or when that month is already saved                                    | `use-statement-review.ts`                                                             |
| 9C.4 | Open the same import for a statement PDF shared from another app                                           | `lib/shared-content.ts`, `shared-statement.service.ts`, `use-shared-statement.ts`     |

**9D — Automatic check, and clean up.**

| Step | What                                                                                               | Files                                                      |
| ---- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| 9D.1 | Check when the app opens, and about once a day in the background                                   | `use-gmail.ts`, `gmail-daily-check.service.ts`, `index.ts` |
| 9D.2 | "New statement found" notification that opens it after the unlock                                  | `lib/notifications.ts`, `use-notification-tap.ts`          |
| 9D.3 | No internet, access ended, wrong account and two phones                                            | Existing files                                             |
| 9D.4 | Review the whole feature for unused and repeated code. Update this plan and the architecture guide | All touched files                                          |

Android decides [when a background task runs](https://docs.expo.dev/versions/latest/sdk/background-task/), so
no time is promised. Opening the app always checks. 9D was built on 2027-01-02.

Before friends connect their own Gmail: publish the Google project, which needs a home page and a privacy policy.
Until then only its test users can connect, and each connection ends after seven days.

---

## 9. Gmail fetch flow (phase 9)

```mermaid
sequenceDiagram
    participant App as Card Wallet (phone)
    participant Google as Gmail API
    participant DB as Supabase

    actor User
    App->>Google: Search when due and authorized
    alt Access expired or revoked
        App-->>User: Offer reconnect or manual import in foreground
    else Authorized search succeeds
        Google-->>App: Candidate message and attachment IDs
        App->>App: Queue unprocessed IDs for this account
        User->>App: Open app, unlock vault and select candidate
        App->>Google: Download attachment
        App->>App: Validate file, unlock, extract, parse and match
        opt Password needed or card ambiguous
            App-->>User: Request input
            User->>App: Provide input or cancel
            App->>App: Resume validation if still active
        end
        alt Unsupported or cancelled
            App-->>User: Explain or dismiss without saving
        else Valid statement
            App-->>User: Preview and flag duplicates or corrections
            opt User approves import or replacement
                App->>App: Recheck session and encrypt on device
                App->>DB: Save with ownership and duplicate checks
                DB-->>App: Result
                App->>App: Mark processed only on success or verified duplicate
            end
        end
    end
```

---

## 10. Quality checklist for every step

- Follow [AGENTS.md](../../AGENTS.md) and the skills it lists.
- One job per file. Routes stay thin. Copy lives in `*.messages.ts`.
- Pure functions for parsing, money, dates and aggregation, with focused tests.
- Synthetic fixtures only. Never commit real statements, names or card digits.
- Never log statement text, passwords or amounts.
- Protect import, preview, history and analytics screens with the existing sensitive-screen controls. Keep sensitive data out of routes, telemetry, notifications and error reports.
- Verify migrations and access policies with separate test accounts before releasing storage changes. Run device tests for PDF handling and account transitions.
- Run `npx expo lint`, `npx tsc --noEmit` and `npm test -- --runInBand` before finishing.
- Update [architecture.md](../architecture/architecture.md) when a phase changes data flow.

---

## 11. Release checkpoints

- **Step 1.1** verifies the native dependencies in a development build. Before distribution, ensure preview users install a compatible APK with a distinct runtime for native changes. Limit OTA updates to compatible runtimes.
- **Phase 2** records the device, engine version, offline results, responsiveness and limitations. Resolve extraction failures before starting the parser.
- **Phase 3** verifies row accuracy and reconciled totals before storage work.
- **Phase 5** delivers manual Axis import, encrypted storage, history and deletion.
- **Phase 7** delivers Analytics for imported statements. Show the latest covered
  date so people know how current the figures are.
- **Phases 8 and 9** expand bank coverage and optional Gmail discovery independently
  of the manual import experience. Confirm Google requirements before wider rollout.

These are planning milestones. A passing step does not authorize a deployment.
