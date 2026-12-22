import type { Ledger } from "@/features/split/balances/balances.schemas";
import {
  buildBalances,
  isMemberSettled,
  summarize,
} from "@/features/split/balances/utils/balances";
import { sharedGroupsLabel } from "@/features/split/balances/utils/format-balance";
import { simplifyDebts } from "@/features/split/balances/utils/simplify-debts";

function ledger(id: string, amount: number, currency = "INR"): Ledger {
  return {
    id,
    name: id,
    kind: id === "direct" ? "direct" : "group",
    currency,
    expense_count: 1,
    revision: 1,
    available: true,
    simplify_debts: false,
    members: [
      { id: "a", name: "A", net: amount },
      { id: "b", name: "B", net: -amount },
    ],
    debts: amount
      ? [{ from: amount > 0 ? "b" : "a", to: amount > 0 ? "a" : "b", amount: Math.abs(amount) }]
      : [],
  };
}
it("keeps offsetting shared and direct debts visible without double counting", () => {
  const data = [ledger("direct", -20000), ledger("Goa", 50000), ledger("Home", -30000)];
  const result = buildBalances(data, "a");
  const rows = result.friends.get("b") ?? [];
  expect(rows.map((row) => row.amount)).toEqual([-20000, 50000, -30000]);
  expect(summarize(rows)).toEqual(result.totals);
  expect(result.totals[0]).toMatchObject({ receive: 50000, owe: 50000 });
  expect(
    buildBalances(data, "b")
      .friends.get("a")
      ?.map((row) => row.amount),
  ).toEqual([20000, -50000, 30000]);
});
it("separates currencies, empty ledgers and unavailable amounts", () => {
  const result = buildBalances(
    [
      ledger("direct", 17),
      ledger("Trip", -10, "USD"),
      { ...ledger("New", 0, "EUR"), expense_count: 0 },
      { ...ledger("Old", 0, "GBP"), available: false },
    ],
    "a",
  );
  expect(result.totals.map((t) => t.receive - t.owe)).toEqual([17, -10, 0, 0]);
  expect(result.totals[2].hasExpenses).toBe(false);
  expect(result.totals[3].available).toBe(false);
  expect(() => buildBalances([{ ...ledger("direct", 20), debts: [] }], "a")).toThrow();
});
it("cancels cycles and simplifies remaining debts within connected sets only", () => {
  const debts = [
    { from: "a", to: "b", amount: 40 },
    { from: "b", to: "c", amount: 40 },
    { from: "c", to: "a", amount: 40 },
  ];
  expect(simplifyDebts(debts)).toEqual([]);
  const other = { from: "d", to: "e", amount: 20 };
  expect(simplifyDebts([...debts.slice(0, 2), { from: "c", to: "a", amount: 20 }, other])).toEqual([
    { from: "a", to: "c", amount: 20 },
    other,
  ]);
  expect(debts[0].amount).toBe(40);
});

it("names one shared group, counts several once each and falls back to outside groups", () => {
  const rows = (...ledgers: Ledger[]) => ledgers.map((item) => ({ ledger: item, amount: 0 }));
  expect(sharedGroupsLabel(rows(ledger("direct", 0)))).toBe("Outside groups");
  expect(sharedGroupsLabel(rows(ledger("direct", 0), ledger("Goa", 0)))).toBe("Goa");
  expect(sharedGroupsLabel(rows(ledger("Goa", 0), ledger("Goa", 0, "USD")))).toBe("Goa");
  expect(sharedGroupsLabel(rows(ledger("Goa", 0), ledger("Home", 0)))).toBe("2 groups");
});

it("treats a zero balance with open debts as settled only when simplified", () => {
  const chain: Ledger = {
    ...ledger("Goa", 0),
    members: [
      { id: "a", name: "A", net: 50 },
      { id: "b", name: "B", net: 0 },
      { id: "c", name: "C", net: -50 },
    ],
    debts: [
      { from: "b", to: "a", amount: 50 },
      { from: "c", to: "b", amount: 50 },
    ],
  };
  const settled = (simplify: boolean) =>
    ["a", "b", "c"].map((id) =>
      isMemberSettled([{ ledger: { ...chain, simplify_debts: simplify }, amount: 0 }], id),
    );
  expect(settled(false)).toEqual([false, false, false]);
  expect(settled(true)).toEqual([false, true, false]);
});

it("requires every currency to be settled", () => {
  const rows = [ledger("Goa", 0), ledger("Goa", 10, "USD")].map((item) => ({
    ledger: item,
    amount: 0,
  }));
  expect(isMemberSettled(rows, "a")).toBe(false);
  expect(isMemberSettled(rows.slice(0, 1), "a")).toBe(true);
});
