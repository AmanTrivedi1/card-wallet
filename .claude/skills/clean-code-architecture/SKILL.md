---
name: clean-code-architecture
description: Card Wallet structure and code quality rules. Use for every change or review of application code, tests, scripts or configuration, including new files, refactoring, naming, moving logic between components, hooks, services and utils, TypeScript types, result types, comments and imports.
---

# Clean code and architecture

**Covers:** official docs, scope, simplicity, file ownership, naming, TypeScript, result types.
**Elsewhere:** hooks, queries and forms in [react-native-development](../react-native-development/SKILL.md). Tests and final review in [testing-code-review](../testing-code-review/SKILL.md). Folder tree and flows in the [architecture guide](../../../docs/architecture/architecture.md#5-current-project-structure).

## Must

### Before editing

- Check the working tree, callers, existing tests and nearby implementations. Preserve unrelated work.
- Define the expected behavior, failure case and verification. For a diagnosis, separate verified causes from hypotheses. For a review or proposal, wait for an implementation request.
- Keep changes focused. Preserve the UI, stored data, public contracts and navigation unless the task calls for a change. Never change a product decision silently.

### Official docs first

Code that works is not enough. It must also be the way the official docs describe.

1. Before writing or changing code that uses a library, read its page for the version in `package.json`. Never answer from memory or copy a blog.
2. Use the documented pattern and names. When the library already has a hook, prop or method for the job, use it instead of writing one.
3. If the docs do not cover the case, or a rule in this repository differs, say so and give the reason before writing the code.
4. In the report, link the page that the approach follows. Existing code is not proof that a pattern is right.
5. When stuck, return to the docs. Never add a workaround, delay or flag only to make something work.

| For                              | Read                                                                                                                                                                                                                 |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| React Native components and APIs | [reactnative.dev](https://reactnative.dev/docs/components-and-apis)                                                                                                                                                  |
| Hooks, state and effects         | [react.dev reference](https://react.dev/reference/react), [when not to use an effect](https://react.dev/learn/you-might-not-need-an-effect), [custom hooks](https://react.dev/learn/reusing-logic-with-custom-hooks) |
| Expo packages                    | `https://docs.expo.dev/versions/v<major>.0.0/`, and [llms.txt](https://docs.expo.dev/llms.txt) for the rest                                                                                                          |
| Screens, routes and parameters   | [Expo Router](https://docs.expo.dev/router/introduction/). It is built on [React Navigation](https://reactnavigation.org/docs/getting-started), which explains the concepts in more depth                            |
| Animation                        | [Reanimated](https://docs.swmansion.com/react-native-reanimated/)                                                                                                                                                    |
| Server data                      | [TanStack Query](https://tanstack.com/query/latest/docs/framework/react/overview)                                                                                                                                    |
| Forms and validation             | [React Hook Form](https://react-hook-form.com/docs), [Zod](https://zod.dev)                                                                                                                                          |
| Styles                           | [NativeWind v5](https://www.nativewind.dev/v5)                                                                                                                                                                       |
| Database, auth and functions     | [Supabase](https://supabase.com/docs), [PostgreSQL](https://www.postgresql.org/docs/current/)                                                                                                                        |
| Types and tests                  | [TypeScript](https://www.typescriptlang.org/docs/), [Jest](https://jestjs.io/docs/getting-started)                                                                                                                   |

### Simplicity

- Write plain code that a beginner can follow. Use everyday words and the library's own terms in names. No clever tricks, no function that hides what it does, and no unexplained value such as `=== "1"`.
- Choose the simplest design that meets today's requirements, including security, error handling and expected data volume. Fix a small bug with the smallest change.
- Reuse before creating. Add a file, table, helper or dependency only when no existing one fits, and say why.
- Never copy a component or function to change a small part of it. Use the existing one, or give it a prop. When one case needs something extra, add it to the same component as an optional part, as `ToastCard` does for Undo, never as a second component beside it. Before writing one, search for what already shows or decides the same thing.
- Keep each rule or decision in one place. When two places need the same answer, they call the same function.
- Similar layout alone is not a duplicate. Share it only when both must always change together, or the shared version becomes harder to read than the two.
- Make the execution path easy to trace. Give a function one clear job. Make side effects such as saving obvious at the call site.
- Extract a typed helper when its name clarifies a decision or several callers share the rule. Avoid chains of pass-through functions and wrappers for hypothetical features.
- Remove obsolete branches, unused exports and unused imports in touched code.
- **Default to no comments.** Add one only when a reader would otherwise break something: a security rule, an order that matters, a server or library limit. Never comment what a component, prop, type or constant is or does; choose a clearer name. Put usage guidance in a skill, not in the code. Before finishing, reread every comment you added and delete those that fail this test.

### Ownership

| Location                      | Responsibility                                                                                                   |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `src/app/`                    | Expo Router routes and layouts. Compose the screen and call its feature hook. No API calls, validation or rules. |
| `src/features/<feature>/`     | The feature's components, hooks, services, utilities, tests and domain modules. Create folders only when needed. |
| `src/components/ui/`          | Shared presentation. Never imports a feature.                                                                    |
| `src/lib/`                    | Platform and service integrations such as Supabase, secure storage and notifications.                            |
| `src/utils/`                  | Pure helpers shared across features. Feature-specific logic stays with its owner.                                |
| `src/providers/`              | Composes app-wide providers. Implementations stay with their feature or theme.                                   |
| `src/theme/` and `global.css` | Appearance, palettes, typography and design tokens.                                                              |
| `supabase/`                   | Versioned migrations and Edge Functions.                                                                         |

- Components render and handle taps. Decisions, calculations and formatting go in a hook or utility. Services talk to the outside. Message files hold only copy.
- Respect domain ownership. Auth owns session state, vault owns keys, cards owns card persistence and NFC, bills owns scheduling. Home composes cards and bills. Statements may read cards, never the reverse.
- No circular imports. ESLint enforces this. A `shared` folder never imports from the features that use it.

### Naming and files

- Kebab-case files and folders: `use-*.ts`, `*.service.ts`, `<feature>.types.ts`, `.schemas.ts`, `.constants.ts`, `.messages.ts`.
- One component per TSX file, with a PascalCase named export and `<Component>Props`. Routes and layouts use default exports. Extract child components into named files. Keep ordinary event handlers with their owner. Follow Expo Router naming for special files.
- camelCase functions and values, `useX` hooks, `isX`, `hasX` or `shouldX` flags, UPPER_SNAKE_CASE constants. Shared `Intl` formatters stay camelCase, such as `monthTitle`. Include units, such as `timeoutMs`. Name meaningful thresholds.
- Import siblings with `./` and everything else, including tested modules, with `@/`. Use type-only imports where they apply. Imports run shortest to longest; `npm run format` sorts them. Follow the repository's EditorConfig, Prettier and ESLint settings.

### TypeScript

- Keep strict types. Validate unknown input at boundaries with Zod or explicit guards. Avoid unchecked casts, non-null assertions and blanket suppressions. Explain unavoidable exceptions locally.
- Use discriminated unions for mutually exclusive states and explicit result types at ambiguous boundaries.
- Services that write return `{ ok: true, … }` or `{ ok: false, error }`, with `error` as a union of known reasons. Never mix IDs and status words in one string.
- Translate database error codes in one helper per feature. Decide from typed states, never from message text.
- Treat money as exact amounts in the smallest unit, with a currency and explicit rounding. Separate refunds, payments and purchases. Keep statement periods distinct from calendar months.

## Prefer

- Early returns over nested conditions, and a few clear steps over a clever one-liner.
- An existing hook or utility file over a new one.
- Treating a function over about 150 lines as a prompt to look for a second job. Leave code that reads clearly as one unit.

## Avoid

| Anti-pattern                                                    | Instead                                      |
| --------------------------------------------------------------- | -------------------------------------------- |
| Repositories, use-case classes or DI containers around one call | A service function called from a hook        |
| A second type copied from a schema                              | `z.infer`                                    |
| `status: string` plus several booleans                          | One discriminated union                      |
| `catch {}` that hides a failed action                           | Return or throw a reason the caller can show |
| Splitting a file only to reduce its length                      | Extract a named job, or leave it             |
| Code written from memory that happens to work                   | The pattern on the library's own page        |

```ts
// Bad: the caller compares words, and a new failure looks like success.
return error ? "stale" : savedId;

// Good
type WriteResult = { ok: true; id: string } | { ok: false; error: "stale" };
```

**Examples to follow:** `split/shared/rejection.ts` (error codes), `split/settlements/services/settlements.service.ts` (results), `split/balances/utils/balances.ts` (pure rules).

## Verify

- [ ] Each library is used the way its official page shows, and the report links that page.
- [ ] Names are plain, and no value or function needs explaining.
- [ ] Another developer can trace the normal and failure paths and find where to change the rule.
- [ ] Every new file, helper or dependency was needed after checking what exists.
- [ ] No logic in routes or components, no feature import in shared code.
- [ ] New files were compared with each other as well as with existing code, and none repeats another.
- [ ] No unused code, needless comments or new suppressions.
- [ ] The architecture guide is updated when a flow, boundary or contract changed.
