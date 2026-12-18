import {
  findDates,
  formatStatementDate,
  formatStatementPeriod,
  parseStatementDate,
} from "@/features/statements/utils/statement-date";

describe("parseStatementDate", () => {
  it.each([
    ["08/11/2026", "2026-11-08"],
    ["8-11-26", "2026-11-08"],
    ["08.11.2026", "2026-11-08"],
    ["08 Nov 2026", "2026-11-08"],
    ["8-Nov-26", "2026-11-08"],
    ["08 November, 2026", "2026-11-08"],
    ["29/02/2028", "2028-02-29"],
  ])("reads %p as %s", (text, iso) => {
    expect(parseStatementDate(text)).toBe(iso);
  });

  it.each([
    "31/02/2026",
    "29/02/2027",
    "00/01/2026",
    "12/13/2026",
    "08 Abc 2026",
    "2026-11-08",
    "",
  ])("rejects %p", (text) => {
    expect(parseStatementDate(text)).toBeNull();
  });
});

describe("findDates", () => {
  it("finds valid dates in order and skips impossible ones", () => {
    expect(findDates("Period 09/11/2026 - 07/12/2026, due 27 Dec 2026, bad 31/02/2026")).toEqual([
      "2026-11-09",
      "2026-12-07",
      "2026-12-27",
    ]);
  });
});

describe("formatting", () => {
  it("formats single dates and periods", () => {
    expect(formatStatementDate("2026-12-07")).toBe("7 Dec 2026");
    expect(formatStatementPeriod("2026-11-09", "2026-12-07")).toBe("9 Nov – 7 Dec 2026");
    expect(formatStatementPeriod("2026-12-28", "2027-01-27")).toBe("28 Dec 2026 – 27 Jan 2027");
  });
});
