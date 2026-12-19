import {
  formatMonth,
  formatMonthShort,
  isMonthKey,
  monthBounds,
  monthsBetween,
  shiftMonth,
  toMonthKey,
  trailingMonths,
} from "@/features/analytics/utils/months";

describe("months", () => {
  it("moves across year boundaries", () => {
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(toMonthKey("2026-11-08")).toBe("2026-11");
  });

  it("knows each month's first and last day, including leap years", () => {
    expect(monthBounds("2026-02")).toEqual({ start: "2026-02-01", end: "2026-02-28" });
    expect(monthBounds("2028-02")).toEqual({ start: "2028-02-01", end: "2028-02-29" });
  });

  it("lists months oldest first", () => {
    expect(trailingMonths("2027-01", 3)).toEqual(["2026-11", "2026-12", "2027-01"]);
    expect(monthsBetween("2026-11", "2027-01")).toEqual(["2026-11", "2026-12", "2027-01"]);
  });

  it("validates and formats month keys", () => {
    expect(isMonthKey("2026-11")).toBe(true);
    expect(isMonthKey("2026-13")).toBe(false);
    expect(isMonthKey(undefined)).toBe(false);
    expect(formatMonth("2026-11")).toBe("November 2026");
    expect(formatMonthShort("2026-11")).toBe("Nov");
  });
});
