---
name: react-native-development
description: Card Wallet rules for React Native, Expo and Expo Router code. Use when writing or changing components, hooks, effects, providers, forms, TanStack Query queries or mutations, retries, navigation, Back handling, lists, app lifecycle, notifications, camera or NFC, and before using any Expo or React Native API.
---

# React Native development

**Covers:** React, data flow, saving safely, navigation, native features, performance.
**Elsewhere:** appearance and states in [mobile-ui-ux](../mobile-ui-ux/SKILL.md). Secrets and sensitive screens in [security-privacy](../security-privacy/SKILL.md). Packages in [build-release](../build-release/SKILL.md).

## Must

### Docs

Follow [Official docs first](../clean-code-architecture/SKILL.md#official-docs-first), which lists every page. Expo changes with every SDK, so use the major version of `expo` in `package.json` in the address.

### Components, hooks and effects

- Call hooks unconditionally at the top level. Keep rendering pure. Compute shared values once above the JSX and keep item-specific work with the item.
- Never call a service or choose what to refetch in a component. ESLint blocks service imports there. Put it in a named hook in the feature's existing hook file.
- Use effects only to synchronize with something external. Include every dependency. Clean up subscriptions, timers, requests and native sessions on cancellation, blur or unmount. Use `useEffectEvent` when an effect needs the latest callback without re-running.
- React Compiler is enabled. Do not add `useMemo`, `useCallback` or `memo` by hand unless profiling shows a need or an API such as `useFocusEffect` requires a stable callback.

### State and data

- Keep transient UI state local. Use the existing contexts for session, vault and theme, TanStack Query for remote data, and React Hook Form with Zod for forms. Do not copy server data into another store. Adding Redux needs a new architectural decision.
- Derive values instead of storing them twice.
- Scope private query keys to the signed-in user and filters. Gate private work on the session and vault with `skipToken`. Pass the query's `signal` where the service supports it.
- Cancel or discard stale results on account change, lock and unmount.
- Invalidate the affected user's queries after a successful mutation.
- Split data refreshes on every mount and focus. Use `isOutdated(query)` so an outdated screen shows loading instead of old values.
- Only `lib/connection.ts` decides whether the app is offline. Read it with `useIsOffline`, never by checking an error's text.
- Keep cached data after a failed refresh and show a retry. Use TanStack's `isLoadingError` and `isRefetchError` to tell a failed first load from a failed refresh, and `retryPage(query)` for paged lists.
- Mutation variables stay in TanStack's cache. Encrypt first, or use `useSplitAction` when they hold a secret.

### Saving

- Prevent double submissions and release busy states on every exit.
- Separate a refusal from a missing answer. A refusal saved nothing, so explain why. A timeout or lost connection leaves the outcome unknown, so lock the fields and offer a retry.
- Create one request ID per logical submit. Reuse the same ID and payload until the server gives a definite answer.
- Bound retries and timeouts. Retry a write only when it is safe against duplicates.
- After a save, the screen's hook calls `allowLeaving()`, navigates and calls `toast.add` with text from the message file. When the guard uses React Hook Form's `isSubmitting`, which is still true then, add an `isSaved` state like `use-card-form.ts`. Never call it from a hook that only saves data, such as a `useMutation` hook, because every screen using it would show the same toast. Never call it from an effect or a component. [mobile-ui-ux](../mobile-ui-ux/SKILL.md) says when a toast fits.
- Preserve manual edits during autofill and check the latest input before applying a delayed result.

### Navigation

- Use Expo Router only. Every file in `src/app/` is a route and `_layout.tsx` defines a navigator, so keep everything else outside. Import `Link`, `router`, `useLocalSearchParams` and `usePreventRemove` from `expo-router`.
- Protect routes with `Stack.Protected` in the layouts. Never rely on it for data security.
- Parse route parameters with a schema and give each one a safe fallback. Never put secrets in them.
- To give a result to the previous screen, pass its ID with `router.dismissTo` and react to that ID in an effect, as in [passing params to a previous screen](https://reactnavigation.org/docs/params#passing-params-to-a-previous-screen). [Parameters hold IDs and screen state](https://reactnavigation.org/docs/params#what-should-be-in-params), never a one-time flag that has to be cleared.
- For work tied to a screen gaining or losing focus use [`useFocusEffect`](https://reactnavigation.org/docs/use-focus-effect), not your own `focus` and `blur` listeners.
- In multi-step screens make Back close one step at a time with `usePreventRemove`. Block it while saving. Confirm before losing edits or leaving a save whose outcome is unknown, using `useLeaveConfirmation` with a `ConfirmSheet`, or `LeaveSheet` when the outcome is unknown.

### Native features

- Check device capability first and provide a manual fallback when hardware or permission is missing.
- Ask for permission only from a user action that needs it. Handle denied, permanently denied and cancelled separately.
- Keep NFC reads user initiated. Stop NFC and camera on cancellation, blur or backgrounding.
- Handle resume, midnight and time zones for dated features. Android pauses JavaScript timers in the background, so check elapsed time on return.

### Performance

- Profile before adding memoization or changing list architecture. Use stable IDs. Avoid repeated requests and expensive work during render.
- Use a `FlatList` with paging for data that grows without a limit, such as history. A mapped list is fine for a handful of rows, and simple comparisons there need no caching.
- Set `initialNumToRender`, `maxToRenderPerBatch` and `windowSize` on every `FlatList`. When its rows are ready as the screen opens, pass them through `useRowsAfterSlide`, or building them makes the slide stutter.

## Prefer

- `Screen` or `FormScreen` for ordinary screens and `HistoryList` for paged history.
- Module-level constants for objects passed to native views such as `WebView`.

## Avoid

| Anti-pattern                                           | Instead                                               |
| ------------------------------------------------------ | ----------------------------------------------------- |
| `useEffect` that copies props or query data into state | Derive it, or keep the opened version with `useState` |
| `onPress={() => query.isError ? a.refetch() : …}`      | A `retry` returned by the hook                        |
| A new request ID on every tap                          | `attempt.current ??= { requestId, entry }`            |
| `FlatList` inside a `ScrollView`                       | List header and footer components                     |
| `!data` treated as "none" or "settled"                 | Separate loading, unavailable, empty and known states |

```tsx
// The hook decides, the component renders.
const { status, retry } = useSettledStatus(group.id);
if (status === "unavailable") return <Button title={messages.retry} onPress={retry} />;
```

**Examples to follow:** `split/balances/hooks/use-balances.ts` (`useSettledStatus`, `useSimplifyDebts`), `split/expenses/hooks/use-save-entry.ts` (safe retry), `split/groups/hooks/use-group-form.ts` (Back guard, then navigation and toast), `cards/nfc/use-card-nfc.ts` (native session).

## Verify

- [ ] Loading, empty, first-load failure, refresh failure and success each behave correctly.
- [ ] A second tap, lost connection, lock, sign-out and account switch during the work are safe.
- [ ] Back works at every step, while saving and after an unknown outcome.
- [ ] Effects clean up and lint shows no dependency warnings.
- [ ] Native behavior was tested on a suitable device, or is reported as untested.
