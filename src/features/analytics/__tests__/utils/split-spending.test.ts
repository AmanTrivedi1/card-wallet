import { sharesOf } from "@/features/analytics/utils/aggregate";
import type { Ledger } from "@/features/split/balances/balances.schemas";
import { buildBalances } from "@/features/split/balances/utils/balances";
import type { SpendingRow } from "@/features/split/spending/spending.schemas";
import {
  balanceIn,
  currenciesIn,
  filterSpending,
  shareByCategory,
  shareTrend,
  sumSpending,
} from "@/features/analytics/utils/split-spending";

function row(change: Partial<SpendingRow>): SpendingRow {
  return {
    ledger_id: "goa",
    month: "2026-12",
    category: "dining",
    currency: "INR",
    total_minor: 300,
    paid_minor: 300,
    share_minor: 100,
    ...change,
  };
}

const rows = [
  row({}),
  row({ category: "transport", paid_minor: 0, share_minor: 250 }),
  row({ ledger_id: "home", month: "2026-10", share_minor: 40 }),
  row({ currency: "USD", share_minor: 999 }),
];

it("keeps groups, months and currencies apart", () => {
  const all = { groupId: null, month: null, currency: "INR" } as const;
  expect(sumSpending(filterSpending(rows, all))).toEqual({ total: 900, paid: 600, share: 390 });
  expect(sumSpending(filterSpending(rows, { ...all, groupId: "goa" })).share).toBe(350);
  expect(sumSpending(filterSpending(rows, { ...all, month: "2026-10" })).share).toBe(40);
  expect(sumSpending(filterSpending(rows, { ...all, currency: "USD" })).share).toBe(999);
});

it("lists rupees first", () => {
  expect(currenciesIn([row({ currency: "EUR" }), ...rows])).toEqual(["INR", "EUR", "USD"]);
  expect(currenciesIn([row({ currency: "USD" })])).toEqual(["USD"]);
});

it("sorts categories, drops zero shares and hides percentages when refunds win", () => {
  const spent = shareByCategory(
    filterSpending(rows, { groupId: "goa", month: null, currency: "INR" }),
  );
  expect(spent).toEqual([
    { category: "transport", paise: 250 },
    { category: "dining", paise: 100 },
  ]);
  const refunded = shareByCategory([
    row({}),
    row({ category: "shopping", share_minor: -50 }),
    row({ category: "other", share_minor: 0 }),
  ]);
  expect(refunded).toEqual([
    { category: "dining", paise: 100 },
    { category: "shopping", paise: -50 },
  ]);
  expect(sharesOf(refunded)).toBeNull();
});

it("shows six months up to the latest, or up to an older chosen month", () => {
  const rupees = filterSpending(rows, { groupId: null, month: null, currency: "INR" });
  const recent = shareTrend(rupees, "2026-10");
  expect(recent.map((point) => point.month)).toEqual([
    "2026-07",
    "2026-08",
    "2026-09",
    "2026-10",
    "2026-11",
    "2026-12",
  ]);
  expect(recent.map((point) => point.paise)).toEqual([0, 0, 0, 40, 0, 350]);
  expect(shareTrend(rupees, "2026-01").at(-1)?.month).toBe("2026-01");
  expect(shareTrend([], null)).toEqual([]);
});

it("reads today's balance of one group or of everything", () => {
  const ledger = (id: string, amount: number, available = true): Ledger => ({
    id,
    name: id,
    kind: "group",
    currency: "INR",
    revision: 1,
    available,
    expense_count: 1,
    simplify_debts: false,
    members: [
      { id: "me", name: "Me", net: amount },
      { id: "you", name: "You", net: -amount },
    ],
    debts: [
      amount > 0 ? { from: "you", to: "me", amount } : { from: "me", to: "you", amount: -amount },
    ],
  });
  const balances = buildBalances([ledger("goa", 500), ledger("home", -200)], "me");
  expect(balanceIn(balances, "goa", "INR")).toBe(500);
  expect(balanceIn(balances, "home", "INR")).toBe(-200);
  expect(balanceIn(balances, null, "INR")).toBe(300);
  expect(balanceIn(balances, null, "USD")).toBe(0);
  const unknown = buildBalances([ledger("goa", 500, false)], "me");
  expect(balanceIn(unknown, "goa", "INR")).toBeNull();
  expect(balanceIn(unknown, null, "INR")).toBeNull();
});
