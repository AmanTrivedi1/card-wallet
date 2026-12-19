import { transaction } from "@/features/analytics/__tests__/fixtures/analytics.fixture";
import {
  filterTransactions,
  percentChange,
  sharesOf,
  spendByCard,
  spendByCategory,
  spendByMerchant,
  spendValue,
  totalSpend,
} from "@/features/analytics/utils/aggregate";

const rows = [
  transaction({ id: "a", amountPaise: 2_510_000, appCategory: "shopping" }),
  transaction({
    id: "b",
    amountPaise: 50_000,
    kind: "refund",
    direction: "credit",
    appCategory: "shopping",
  }),
  transaction({
    id: "c",
    amountPaise: 1_000_000,
    kind: "payment",
    direction: "credit",
    appCategory: null,
  }),
  transaction({ id: "d", amountPaise: 708, kind: "fee", appCategory: null }),
  transaction({
    id: "e",
    cardId: "card-2",
    amountPaise: 1_820_000,
    appCategory: "dining",
    description: "SAMPLE CAFE,DELHI",
    merchant: "SAMPLE CAFE",
    date: "2026-12-02",
  }),
];

describe("spendValue and totalSpend", () => {
  it("counts purchases minus refunds and ignores payments and charges", () => {
    expect(rows.map(spendValue)).toEqual([2_510_000, -50_000, 0, 0, 1_820_000]);
    expect(totalSpend(rows)).toBe(4_280_000);
  });

  it("matches the plan's worked example", () => {
    expect(
      totalSpend([
        transaction({ id: "x", amountPaise: 2_510_000 }),
        transaction({ id: "y", amountPaise: 50_000, kind: "refund", direction: "credit" }),
        transaction({ id: "z", amountPaise: 1_820_000, cardId: "card-2" }),
      ]),
    ).toBe(4_280_000);
  });
});

describe("filterTransactions", () => {
  it("filters by month, statement, card, category and search", () => {
    expect(filterTransactions(rows, { period: { kind: "month", month: "2026-11" } })).toHaveLength(
      4,
    );
    expect(
      filterTransactions(rows, {
        period: { kind: "statement", statementId: "statement-1", start: "", end: "" },
      }),
    ).toHaveLength(5);
    expect(filterTransactions(rows, { cardId: "card-2" })).toHaveLength(1);
    expect(filterTransactions(rows, { category: "dining" })).toHaveLength(1);
    expect(filterTransactions(rows, { search: "sample store" })).toHaveLength(4);
  });
});

describe("breakdowns", () => {
  it("totals by category, card and merchant, largest first", () => {
    expect(spendByCategory(rows)).toEqual([
      { category: "shopping", paise: 2_460_000 },
      { category: "dining", paise: 1_820_000 },
    ]);
    expect(spendByCard(rows)).toEqual([
      { cardId: "card-1", paise: 2_460_000, count: 2 },
      { cardId: "card-2", paise: 1_820_000, count: 1 },
    ]);
    expect(spendByMerchant(rows)[0]).toMatchObject({ merchant: "SAMPLE STORE", paise: 2_460_000 });
  });
});

describe("percentChange and sharesOf", () => {
  it("compares only against a positive baseline", () => {
    expect(percentChange(4_280_000, 4_652_174)).toBe(-8);
    expect(percentChange(100, 0)).toBeNull();
  });

  it("gives shares only when they are meaningful", () => {
    expect(sharesOf([{ paise: 300 }, { paise: 100 }])).toEqual([
      { paise: 300, share: 0.75 },
      { paise: 100, share: 0.25 },
    ]);
    expect(sharesOf([{ paise: 300 }, { paise: -100 }])).toBeNull();
    expect(sharesOf([])).toBeNull();
  });
});
