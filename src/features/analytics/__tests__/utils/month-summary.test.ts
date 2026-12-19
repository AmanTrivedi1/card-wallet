import { span, transaction } from "@/features/analytics/__tests__/fixtures/analytics.fixture";
import { summarizeMonth } from "@/features/analytics/utils/month-summary";

const spans = [
  span({ statementId: "oct", start: "2026-10-01", end: "2026-10-31" }),
  span({ statementId: "nov", start: "2026-11-01", end: "2026-11-30" }),
];
const transactions = [
  transaction({ id: "o", statementId: "oct", date: "2026-10-12", amountPaise: 50_000 }),
  transaction({ id: "n", statementId: "nov", date: "2026-11-12", amountPaise: 46_000 }),
];

describe("summarizeMonth", () => {
  it("reports totals, trend and change between two complete months", () => {
    const summary = summarizeMonth({
      transactions,
      spans,
      cardIds: ["card-1"],
      month: "2026-11",
      trendMonths: 3,
    });

    expect(summary).toMatchObject({
      totalPaise: 46_000,
      coverage: "complete",
      previousMonth: "2026-10",
      changePercent: -8,
    });
    expect(summary.trend).toEqual([
      { month: "2026-09", paise: 0, coverage: "missing" },
      { month: "2026-10", paise: 50_000, coverage: "complete" },
      { month: "2026-11", paise: 46_000, coverage: "complete" },
    ]);
  });

  it("hides the change when either month is only partly covered", () => {
    const partial = [span({ statementId: "nov", start: "2026-11-01", end: "2026-11-30" })];

    expect(
      summarizeMonth({
        transactions,
        spans: partial,
        cardIds: ["card-1"],
        month: "2026-11",
        trendMonths: 1,
      }).changePercent,
    ).toBeNull();
  });
});
