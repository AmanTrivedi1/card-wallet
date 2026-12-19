import { span } from "@/features/analytics/__tests__/fixtures/analytics.fixture";
import {
  initialMonth,
  periodId,
  periodLabel,
  periodOptions,
} from "@/features/analytics/utils/periods";

describe("periods", () => {
  const spans = [span({ statementId: "nov", start: "2026-11-09", end: "2026-12-07" })];

  it("offers months first, then exact statement periods", () => {
    expect(periodOptions(spans, true).map((option) => option.label)).toEqual([
      "December 2026",
      "November 2026",
      "9 Nov – 7 Dec 2026",
    ]);
    expect(periodOptions(spans, false)).toHaveLength(2);
  });

  it("identifies and labels periods", () => {
    const statement = {
      kind: "statement",
      statementId: "nov",
      start: "2026-11-09",
      end: "2026-12-07",
    } as const;

    expect(periodId(statement)).toBe("statement:nov");
    expect(periodLabel({ kind: "month", month: "2026-11" })).toBe("November 2026");
  });

  it("uses a valid, covered month from the route or the newest one", () => {
    expect(initialMonth("2026-11", ["2026-12", "2026-11"])).toBe("2026-11");
    expect(initialMonth("2026-01", ["2026-12", "2026-11"])).toBe("2026-12");
    expect(initialMonth(undefined, [])).toBeNull();
  });
});
