import { formatDateTime, formatOrdinal, formatPastDay } from "@/utils/date";

describe("formatOrdinal", () => {
  it.each([
    [1, "1st"],
    [2, "2nd"],
    [3, "3rd"],
    [4, "4th"],
    [11, "11th"],
    [12, "12th"],
    [13, "13th"],
    [21, "21st"],
    [22, "22nd"],
    [23, "23rd"],
    [31, "31st"],
  ])("formats %i as %s", (day, expected) => {
    expect(formatOrdinal(day)).toBe(expected);
  });
});

it("shows the year only for dates in another year", () => {
  const date = new Date(2026, 11, 24, 4, 34);
  expect(formatDateTime(date, new Date(2026, 11, 25))).toMatch(/^24 Dec, .*4:34/);
  expect(formatDateTime(date, new Date(2027, 0, 1))).toMatch(/^24 Dec 2026, .*4:34/);
});

it("names today and yesterday, and dates older days", () => {
  const now = new Date(2027, 0, 2, 0, 5);
  expect(formatPastDay(new Date(2027, 0, 2, 0, 1), now)).toBe("Today");
  expect(formatPastDay(new Date(2027, 0, 1, 23, 59), now)).toBe("Yesterday");
  expect(formatPastDay(new Date(2026, 11, 31, 12), now)).toBe("31 Dec 2026");
});
