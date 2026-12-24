import type { Currency } from "@/features/split/shared/currencies";
import type { Ledger } from "@/features/split/balances/balances.schemas";
import { buildBalances } from "@/features/split/balances/utils/balances";
import {
  canSettle,
  compactFriendBalance,
  compactGroupBalance,
} from "@/features/split/balances/utils/compact-balance";

function trip(currency: Currency, amount: number): Ledger {
  return {
    id: "trip",
    name: "Trip",
    kind: "group",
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

function compact(...ledgers: Ledger[]) {
  const { friends, groups } = buildBalances(ledgers, "a");
  const friend = compactFriendBalance(friends.get("b") ?? []);
  expect(compactGroupBalance(groups.get("trip") ?? [])).toEqual(friend);
  return friend;
}

it("shows rupees first and counts the other currencies", () => {
  expect(compact(trip("EUR", 2000), trip("INR", 50000), trip("JPY", 751))).toEqual({
    state: "open",
    isDebt: false,
    status: "You get back",
    amount: "₹500",
    more: "+2 more",
  });
});

it("says when a hidden currency is a debt", () => {
  expect(compact(trip("INR", 50000), trip("USD", -1000))?.more).toBe("+1 more, you owe in 1");
  expect(compact(trip("INR", -50000), trip("USD", -1000))).toMatchObject({
    isDebt: true,
    status: "You owe",
    more: "+1 more",
  });
});

it("skips settled currencies until everything is settled", () => {
  expect(compact(trip("INR", 0), trip("USD", 1000))).toMatchObject({ amount: "$10" });
  expect(compact(trip("INR", 0), trip("USD", 1000))?.more).toBeUndefined();
  expect(compact(trip("INR", 0), trip("USD", 0))).toMatchObject({
    state: "settled",
    status: "Settled",
  });
});

it("offers to settle up only while a payment is open", () => {
  expect(canSettle(compact(trip("INR", 50000)))).toBe(true);
  expect(canSettle(compact(trip("INR", -50000)))).toBe(true);
  expect(canSettle(compact(trip("INR", 0)))).toBe(false);
  expect(canSettle(compact({ ...trip("INR", 0), expense_count: 0 }))).toBe(false);
  expect(canSettle(compact({ ...trip("INR", 50000), available: false }))).toBe(false);
  expect(canSettle(undefined)).toBe(false);
});

it("still offers it when debts cancel out", () => {
  const debts = [
    { from: "b", to: "a", amount: 100 },
    { from: "a", to: "c", amount: 100 },
  ];
  const members = [
    { id: "a", name: "A", net: 0 },
    { id: "b", name: "B", net: -100 },
    { id: "c", name: "C", net: 100 },
  ];
  const { groups } = buildBalances([{ ...trip("INR", 0), members, debts }], "a");
  expect(compactGroupBalance(groups.get("trip") ?? [])?.state).toBe("even");
  expect(canSettle(compactGroupBalance(groups.get("trip") ?? []))).toBe(true);
});
