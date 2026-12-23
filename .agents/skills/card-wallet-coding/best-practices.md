# Card Wallet coding practices

Read before each code change or review. Apply the sections relevant to the change.
Use the nearest maintained example and [architecture guide](../../../docs/architecture/architecture.md)
for context. Keep the rules here aligned with the code when a convention changes.

## Scope and design

- Check the working tree, local instructions, callers, existing tests and nearby implementations first. Preserve unrelated work. For a diagnosis, distinguish verified causes from hypotheses. For a review or proposal, wait for an implementation request.
- Define the expected behavior, failure case and verification before editing. Keep changes focused. Preserve the UI, stored data, public contracts and navigation unless the task calls for a change.

## Simplicity and readability

- Choose the simplest design that meets the current requirements, including security, error handling and expected data volume. Prefer a few clear steps over a clever one-liner or deeply nested conditions.
- Make the execution path easy to trace. Give functions one clear job, name inputs and results by purpose, and make side effects such as saving data obvious at the call site. Name meaningful thresholds. Write a comment only when the code cannot show why something is done, such as a security or ordering constraint. Never describe what a name already says.
- Keep related logic together and reuse existing solutions when they fit. Extract a typed helper when its name clarifies a decision or several callers must share the same rule. Avoid chains of pass-through functions, speculative wrappers and dependencies added only for hypothetical future features.
- During review, check whether another developer can trace the normal and failure paths and see where to change a rule. Simplify any unnecessary steps and remove obsolete branches and unused imports in touched code.
- Treat a function, hook or component over about 150 lines as a prompt to look for a second job to extract. Do not split code that reads clearly as one unit.

## Ownership and naming

| Location                      | Responsibility                                                                                                                              |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/`                    | Expo Router routes and layouts. Compose the screen and call its feature hook. Keep API calls, validation and business rules outside routes. |
| `src/features/<feature>/`     | Own the feature's components, hooks, services, utilities, tests and domain-specific modules. Create folders only when needed.               |
| `src/components/ui/`          | Shared presentation and interaction patterns. Keep independent of features.                                                                 |
| `src/lib/`                    | Platform and service integrations such as Supabase, secure storage and notifications.                                                       |
| `src/utils/`                  | Pure helpers shared across features. Keep feature-specific logic with its owner.                                                            |
| `src/providers/`              | Compose app-wide providers. Keep provider implementations with their feature or theme.                                                      |
| `src/theme/` and `global.css` | Appearance, palettes, typography and design tokens.                                                                                         |
| `supabase/`                   | Versioned database migrations and Edge Functions.                                                                                           |

- Respect domain ownership. Auth owns session state, vault owns keys, cards owns card persistence and NFC, bills owns scheduling. Avoid circular dependencies and feature imports in shared utilities.
- Use kebab-case for files and folders. Use `use-*.ts` for hooks, `*.service.ts` for services and `<feature>.types.ts`, `.schemas.ts`, `.constants.ts` and `.messages.ts` for standard modules. Keep message files focused on copy. Put decisions, calculations and formatting logic in the appropriate utility or hook.
- Use one React component per TSX file. Extract child components into named files. Keep ordinary event handlers with their owner. Use PascalCase named exports, `<Component>Props`, and default exports for route screens and layouts. Follow Expo Router naming for special files.
- Use camelCase for functions and values, `useX` for hooks, `isX`, `hasX` or `shouldX` for flags and UPPER_SNAKE_CASE for module constants. Shared `Intl` formatters stay camelCase, such as `monthTitle`. Name values by purpose and include units such as `timeoutMs`.
- In app code use `./` for siblings and `@/` for other folders. Import tested modules with `@/`. Use type-only imports where applicable. Order imports from shortest to longest; `npm run format` does this. Follow the repository's EditorConfig, Prettier and ESLint settings. Format only touched files.

## TypeScript, React and data flow

- Keep strict types. Validate unknown input at boundaries with schemas or explicit guards. Narrow errors, handle missing values and avoid unchecked casts, non-null assertions and blanket lint suppressions. Explain unavoidable exceptions locally.
- Prefer early returns, explicit result types for ambiguous boundaries and discriminated unions for mutually exclusive states. Keep rendering pure and JSX easy to scan. Compute shared values once above JSX. Keep item-specific work with the item.
- Never call a service or choose what to refetch in a component. ESLint blocks service imports there. Put it in a named hook in the feature's existing hook file and let the component render and handle taps. Example: `useSimplifyDebts` in `split/balances/hooks/use-balances.ts`.
- Call hooks unconditionally at the top level. Use effects for external synchronization. Include dependencies and clean up subscriptions, timers, requests and native sessions on cancellation, blur or unmount as appropriate.
- Keep transient UI state local. Use existing Context providers for shared session, vault and theme state, TanStack Query for remote data, and React Hook Form with Zod for forms. Avoid duplicating server data in another store or adding Redux without a new architectural decision.
- Scope private query keys to the authenticated user and relevant filters. Gate private work on the session and vault. Cancel or discard stale results on account changes, lock and unmount. On logout clear sensitive caches, cancel scheduled reminders and lock the vault. Invalidate the affected user's queries after successful mutations.
- Preserve manual edits during autofill. Check the latest input before applying delayed results. Prevent double submissions, release busy states on every exit and handle permission denial, cancellation, empty results, first-load failures and refresh failures distinctly.
- Retain permitted cached data on a temporary refresh failure with a retry action. Bound retries and timeouts. Retry writes only when safe against duplicates. Surface actionable failures without exposing raw backend messages.
- Return `{ ok: true, … }` or `{ ok: false, error }` from services that write, with `error` as a union of known reasons. Do not mix IDs and status words in one string. Example: `split/settlements/services/settlements.service.ts`.
- Keep a refusal separate from a missing answer. A refusal means nothing was saved, so explain why. A timeout or lost connection leaves the outcome unknown, so offer a retry.
- Create one request ID per logical submit. Reuse the same ID and payload until the server gives a definite answer.
- Translate database error codes in one helper per feature instead of repeating code checks in each function.
- Decide from typed states, never by comparing message text.

## Mobile experience and performance

- Reuse existing screens, sheets, buttons, fields and notices. Use `FormScreen` for keyboard-aware forms and its action slot for the primary action. Let parents control outer spacing with `className`. Preserve safe areas and scrolling with the keyboard open.
- Use semantic theme classes and `useTheme().colors` for native values. Use `AccentText` for the coloured word in a heading; nested `text-accent` can keep an old accent. Merge class names with `cn()` from `@/utils/cn`. Write NativeWind line heights as unitless `calc()` values. Check light, dark and custom accent contrast. Follow existing typography, radii and spacing. Keep original design references intact.
- Provide accessible labels, roles and states, usable touch targets, readable text at larger font sizes and non-color cues. Check long content, small screens, focus order, back navigation and disabled or loading actions.
- In multi-step screens make Back close one step at a time with `usePreventRemove`. Block it while saving. Confirm before losing edits or leaving a save whose outcome is unknown.
- Check device capability before native operations. Provide a manual fallback when hardware or permissions are unavailable. Test device-specific behavior on suitable hardware. Keep NFC reads user initiated and stop them on cancellation or backgrounding.
- React Compiler is enabled. Do not add `useMemo`, `useCallback` or `memo` by hand unless profiling shows a need or an API such as `useFocusEffect` requires a stable callback.
- Profile before adding memoization or changing list architecture. Use stable IDs, avoid repeated network requests and expensive work during render, and virtualize long lists when useful. Simple comparisons in small lists rarely warrant extra caching.
- Treat money as exact amounts with currency and explicit rounding. Separate refunds, payments and purchases. Keep statement periods distinct from calendar months. Test date boundaries, local time, short months and resume after midnight when relevant.

## Privacy, storage and backend

- Treat client configuration and bundled assets as readable. Put only public client values in `EXPO_PUBLIC_*`. Keep privileged keys server-side. Never commit `.env`, signing material, real statements or `docs/prompts/`. Use placeholders in samples.
- Keep card secrets within the existing vault boundary. Reuse reviewed cryptography and secure storage. Never hardcode secrets or silently change key derivation, nonce handling or stored formats. Plan backwards-compatible reads and migration before changing encrypted data.
- Minimize collection and retention. Never expose full card numbers, CVVs, passwords, tokens, recovery keys, raw NFC responses or statement contents in logs, analytics, errors, screenshots, URLs, notifications or fixtures. Use synthetic test data. For diagnostics log only safe stages and error categories.
- As an agent, never print real card numbers, CVVs or recovery keys in terminal output, emulator UI dumps or screenshots you share; mask them. Never type the user's password or passphrase; ask the user to sign in or unlock.
- Use `FormScreen sensitive` on sensitive forms and `useSensitiveScreen()` on other sensitive screens. Preserve reveal timeouts, blur and background masking, clipboard cleanup and vault lock behavior.
- Request only permissions needed for a user-initiated feature. Explain access and provide a fallback where possible. Validate imported files, limit size and processing time, handle malformed or duplicate input and clean up temporary data.
- Enforce authorization on the server. Derive identity from authenticated requests. Check grants and RLS policies for each allowed operation, including ownership on writes. Verify denial for anonymous and cross-account access. Keep privileged credentials out of clients.
- In a database function that writes shared data, check the actor and membership, lock the affected rows in a consistent order, return the earlier result for a repeated request ID, check the expected revision, validate the values, then write the rows and one activity event together. Set `search_path = ''`, revoke default access and grant only the needed roles.
- Use versioned migrations and parameterized queries. Validate Edge Function inputs and responses, bound external requests and avoid leaking internals. Plan compatibility with installed clients and a recovery path for risky data changes. Keep live database changes separate from local edits.

## Tests, review and delivery

- Add focused tests for changed behavior, regressions, security boundaries or meaningful edge cases. Prefer extending an existing suite. Avoid tests for implementation details, trivial wrappers and duplicate coverage. Documentation-only changes need no new unit tests.
- Mirror feature paths in `__tests__/`, such as `cards/__tests__/utils/card-number.test.ts`. Follow the same convention for shared modules. Make time, network and native dependencies deterministic. Test observable outcomes.
- Run relevant checks during development. Before finishing code changes run `npm run check`, which covers typecheck, lint, formatting and the full Jest suite, and run `git diff --check`. GitHub Actions runs the same command on every push.
- `eslint-suppressions.json` records older non-null assertions. Never add to it. When you remove a recorded one, run `npx eslint . --prune-suppressions`.
- Check migrations and Edge Functions with their own tooling when touched. App TypeScript checks exclude Supabase functions. Distinguish automated checks from device verification. State any untested behavior or blockers.
- Review the final diff for scope, sensitive data, duplicated logic, cleanup and regressions. Update architecture documentation and diagrams when flows, boundaries or contracts change.
- Check dependency compatibility and native impact before adding packages. Use the Expo commands in `AGENTS.md`. Keep generated native folders untouched. Match OTA channel, environment and runtime to the target build. Native changes need a compatible EAS build.
- Work on `main` unless directed otherwise. Leave commits to the user. Do not publish, deploy, run cloud builds or push updates without a request for that action. Summarize changes, checks and any release implications briefly.
