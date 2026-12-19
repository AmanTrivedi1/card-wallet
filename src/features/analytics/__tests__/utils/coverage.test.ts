import { span } from "@/features/analytics/__tests__/fixtures/analytics.fixture";
import { coveredMonths, monthCoverage, toStatementSpan } from "@/features/analytics/utils/coverage";

describe("toStatementSpan", () => {
  it("uses the printed period, or assumes one billing cycle", () => {
    expect(
      toStatementSpan({ id: "s", cardId: "c", periodStart: "2026-11-09", periodEnd: "2026-12-07" }),
    ).toEqual({ statementId: "s", cardId: "c", start: "2026-11-09", end: "2026-12-07" });
    expect(
      toStatementSpan({ id: "s", cardId: "c", periodStart: null, periodEnd: "2026-12-07" }).start,
    ).toBe("2026-11-08");
  });
});

describe("monthCoverage", () => {
  const billing = [
    span({ statementId: "oct", start: "2026-10-09", end: "2026-11-08" }),
    span({ statementId: "nov", start: "2026-11-09", end: "2026-12-07" }),
  ];

  it("is complete when the card's statements cover every day", () => {
    expect(monthCoverage(billing, "2026-11", ["card-1"])).toBe("complete");
  });

  it("is partial when days are missing and missing when nothing touches it", () => {
    expect(monthCoverage(billing, "2026-12", ["card-1"])).toBe("partial");
    expect(monthCoverage(billing, "2027-02", ["card-1"])).toBe("missing");
  });

  it("needs every chosen card to be covered", () => {
    expect(monthCoverage(billing, "2026-11", ["card-1", "card-2"])).toBe("partial");
    expect(monthCoverage(billing, "2026-11", [])).toBe("missing");
  });

  it("lists covered months newest first", () => {
    expect(coveredMonths(billing)).toEqual(["2026-12", "2026-11", "2026-10"]);
  });
});
