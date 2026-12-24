---
name: testing-code-review
description: Card Wallet testing, verification and code review rules. Use before finishing any code change, when adding or changing tests, when fixing a bug or regression, and when asked to review, audit or check code or a diff.
---

# Testing and code review

**Covers:** what to test, how tests are written, final checks, reviewing and reporting.
**Elsewhere:** each skill's own Verify list. Test strategy in the [architecture guide](../../../docs/architecture/architecture.md#12-testing-strategy).

## Must

### Tests

- Add focused tests for changed behavior, regressions, security boundaries and meaningful edge cases. A bug fix gets a test that fails without it.
- Prefer extending an existing suite. Skip tests for implementation details, trivial wrappers, duplicate coverage and documentation-only changes.
- Mirror feature paths in `__tests__/`, such as `cards/__tests__/utils/card-number.test.ts`, and import with `@/`. Shared modules follow the same convention. Keep synthetic data in `__tests__/fixtures/`.
- Test observable outcomes. Make time, network and native dependencies deterministic.
- Test date boundaries, local time, short months and resume after midnight when relevant, and exact money with more than one currency.
- Never use real card data or statements.

### Checks before finishing

1. `npm run format`. The repository is already formatted, so only files you touched should change.
2. `npm run check`: typecheck, lint with no warnings, formatting and all Jest tests. `.githooks/pre-push` runs it before every push, and GitHub Actions on pushes to `main` and on pull requests.
3. `git diff --check`.
4. Bundle or device checks when the change needs them. Jest does not run the app.

- `eslint-suppressions.json` records older non-null assertions. Never add to it. When you remove one, run `npx eslint . --prune-suppressions`.
- Never weaken a rule, type or test to make a check pass.

### Reviewing

- Review the final diff for scope, sensitive data, duplicated logic, cleanup and regressions. Complete the Verify list of every loaded skill.
- For a review request, report findings without modifying files. Rank them by impact, cite file and line, give the failure scenario, and separate confirmed problems from ideas. Do not report taste as a defect.
- Check a suspected bug against the code, the server rule or a run before reporting it.

### Reporting

- Summarize changes, checks and release steps briefly, in plain language.
- Distinguish automated checks from device verification. State untested behavior and blockers. Never claim a check that was not run.

## Prefer

- Pure functions in `utils/`, because they are the cheapest to test well.
- Calling a hook directly with mocked React and services, as existing hook tests do. No component test library is installed; adding one needs approval.

## Avoid

- Snapshot tests of whole screens.
- Mocking the function under test.
- Tests that only repeat the implementation or raise coverage.

```ts
it("starts a new request after the server refuses one", async () => {
  expect(await save(entry)).toBeUndefined();
  expect(await save(changed)).toBe(savedId);
  expect(secondRequestId).not.toBe(firstRequestId);
});
```

**Examples to follow:** `split/expenses/__tests__/hooks/use-save-entry.test.ts`, `vault/__tests__/providers/vault-provider.test.ts`, `split/balances/__tests__/utils/balances.test.ts`.

## Verify

- [ ] All four checks passed on the final code.
- [ ] Changed behavior has a test, or the report says why not.
- [ ] The Verify list of every loaded skill is complete.
- [ ] The report names what was not tested.
