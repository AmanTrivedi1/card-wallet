import { formatMonth, startsMonth } from "@/features/split/shared/expense-month";

it("keeps the first and last day in their own month", () => {
  expect(formatMonth("2026-12-01")).toBe("December 2026");
  expect(formatMonth("2026-12-31")).toBe("December 2026");
});

it("titles each later month once, including the same month of another year", () => {
  const items = ["2026-12-20", "2026-12-01", "2026-11-30", "2025-11-30"].map((date) => ({
    occurred_on: date,
  }));
  expect(items.map((_, index) => startsMonth(items, index))).toEqual([false, false, true, true]);
});
