import type { CardPurchase } from "@/features/split/purchases/purchases.types";
import { summarizeSharedSpending } from "@/features/analytics/utils/shared-spending";

function purchase(source: string, date: string, share: number | null): CardPurchase {
  return {
    source,
    cardId: "card-1",
    date,
    name: "Sample Cafe",
    amountPaise: 360_000,
    category: "dining",
    shared:
      share === null
        ? null
        : {
            source,
            expense_id: "expense",
            title: "Dinner",
            group_name: "Goa",
            share_minor: share,
            currency: "INR",
            can_open: true,
          },
  };
}

it("counts a ₹3,600 purchase split by three as a ₹1,200 share", () => {
  const summary = summarizeSharedSpending(
    [
      purchase("a", "2026-12-01", 120_000),
      purchase("b", "2026-12-31", null),
      purchase("c", "2026-11-30", 90_000),
    ],
    "2026-12",
  );
  expect(summary.items.map((item) => item.source)).toEqual(["a"]);
  expect(summary).toMatchObject({ chargedPaise: 360_000, sharePaise: 120_000 });
});

it("leaves out a share changed to another currency", () => {
  const item = purchase("a", "2026-12-01", 120_000);
  const shared = item.shared && ({ ...item.shared, currency: "USD" } as const);
  expect(summarizeSharedSpending([{ ...item, shared }], "2026-12").items).toEqual([]);
});

it("is zero when nothing was shared", () => {
  expect(summarizeSharedSpending([purchase("a", "2026-12-01", null)], "2026-12")).toEqual({
    items: [],
    chargedPaise: 0,
    sharePaise: 0,
  });
});
