import {
  describeCardFilters,
  describeSpendingFilters,
} from "@/features/analytics/utils/describe-filters";

const period = { kind: "month", month: "2026-11" } as const;
const card = { issuerName: "Aurum", cardName: "Platinum", lastFour: "0000" };

it("always names the period and the card, and the category only when one is chosen", () => {
  expect(describeCardFilters({ period })).toBe("November 2026 · All cards");
  expect(describeCardFilters({ period, card, category: "dining" })).toBe(
    "November 2026 · Aurum Platinum •• 0000 · Dining",
  );
});

it("names the currency only when there is a choice", () => {
  expect(describeSpendingFilters({ month: null, currency: null })).toBe(
    "All groups and friends · All time",
  );
  expect(describeSpendingFilters({ groupName: "Goa", month: "2026-11", currency: "USD" })).toBe(
    "Goa · November 2026 · USD",
  );
});
