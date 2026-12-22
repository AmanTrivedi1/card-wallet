import type { Expense } from "@/features/split/expenses/expenses.schemas";
import { allocateShares } from "@/features/split/expenses/utils/allocate-shares";
import { startEditDraft, startNewDraft } from "@/features/split/expenses/utils/start-draft";

const members = ["a", "b"].map((id) => ({ id, name: id }));
function saved(method: Expense["method"], inputs: number[], amounts: number[]): Expense {
  return {
    id: "expense",
    ledger_id: "ledger",
    title: "Dinner",
    category: "dining",
    note: "Window table",
    currency: "INR",
    occurred_on: "2026-12-14",
    total_minor: 10001,
    method,
    type: "purchase",
    revision: 3,
    deleted_at: null,
    original_expense_id: null,
    split_recurring: null,
    split_expense_payers: [{ id: "p", member_id: "b", amount_minor: 10001 }],
    split_expense_shares: amounts.map((amount, index) => ({
      id: "s" + index,
      member_id: ["a", "b"][index] ?? null,
      amount_minor: amount,
      allocation_input: inputs[index] ?? 0,
    })),
    split_ledgers: { name: "Goa", kind: "group", archived_at: null },
  };
}

it.each([
  ["equal", [1, 1], [5001, 5000]],
  ["exact", [4001, 6000], [4001, 6000]],
  ["percent", [3333, 6667], [3333, 6668]],
  ["shares", [1, 3], [2500, 7501]],
  ["adjust", [1001, 0], [5501, 4500]],
] as const)("reopens a %s split with the same shares", (method, inputs, amounts) => {
  const draft = startEditDraft(saved(method, [...inputs], [...amounts]), members, "a");
  expect(draft.values).toEqual({
    title: "Dinner",
    amount: "100.01",
    currency: "INR",
    note: "Window table",
    date: "2026-12-14",
  });
  expect(draft.payers).toEqual({ mode: "single", id: "b" });
  expect(draft.requiresReview).toBe(false);
  const { shares } = allocateShares(10001, "INR", draft.participantIds, draft.rule);
  expect(shares?.map((share) => share.paise)).toEqual(amounts);
  expect(shares?.map((share) => share.input)).toEqual(inputs);
});

it("reopens a yen expense without decimals, but keeps those of its percentages", () => {
  const yen = { ...saved("percent", [3333, 6667], [3333, 6668]), currency: "JPY" } as const;
  const { values, rule } = startEditDraft(yen, members, "a");
  expect(values).toMatchObject({ amount: "10001", currency: "JPY" });
  expect(rule.values).toEqual({ a: "33.33", b: "66.67" });
});

it("starts with the last currency", () => {
  expect(startNewDraft(members, "a", null, "USD").values.currency).toBe("USD");
});

it("asks for a review when someone on the expense has left", () => {
  const draft = startEditDraft(saved("equal", [1, 1], [5001, 5000]), members.slice(1), "b");
  expect(draft.participantIds).toEqual(["b"]);
  expect(draft.requiresReview).toBe(true);
});

it("keeps how often a bill repeats", () => {
  const repeating = {
    ...saved("equal", [1, 1], [5001, 5000]),
    split_recurring: { frequency: "monthly", next_on: "2027-01-14" },
  } as const;
  expect(startEditDraft(repeating, members, "a").repeat).toBe("monthly");
  expect(startNewDraft(members, "a", null, "INR").repeat).toBeNull();
});

it("starts from a card purchase with the user as the payer", () => {
  const purchase = {
    source: "private",
    category: "dining",
    values: { title: "Sample Cafe", amount: "3600", currency: "INR", date: "2026-12-14", note: "" },
  } as const;
  expect(startNewDraft(members, "a", null, "USD", purchase)).toMatchObject({
    ...purchase,
    type: "purchase",
    payers: { mode: "single", id: "a" },
    participantIds: ["a", "b"],
  });
});
