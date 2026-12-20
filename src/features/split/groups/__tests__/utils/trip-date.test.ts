import {
  initialTripDate,
  parseTripDate,
  toTripDate,
} from "@/features/split/groups/utils/trip-date";

it("round-trips a saved trip date in local time", () => {
  const day = new Date(2028, 1, 29, 12);
  expect(parseTripDate("2028-02-29")).toEqual(day);
  expect(toTripDate(day)).toBe("2028-02-29");
  expect(parseTripDate("")).toBeUndefined();
  expect(parseTripDate("2026-02-29")).toBeUndefined();
  expect(parseTripDate("2026-")).toBeUndefined();
});

it("keeps local dates at both ends of the day", () => {
  expect(toTripDate(new Date(2027, 0, 1, 0, 1))).toBe("2027-01-01");
  expect(toTripDate(new Date(2026, 11, 31, 23, 59))).toBe("2026-12-31");
});

it("opens within the other date's limit and allows same-day trips", () => {
  const start = new Date(2026, 5, 1);
  const end = new Date(2026, 5, 3);
  expect(initialTripDate(start, end)).toEqual(end);
  expect(initialTripDate(end, undefined, start)).toEqual(start);
  expect(initialTripDate(end, start)).toEqual(end);
  expect(initialTripDate(start, start)).toEqual(start);
});
