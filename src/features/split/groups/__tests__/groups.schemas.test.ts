import { groupFormSchema } from "@/features/split/groups/groups.schemas";

const trip = { name: "  Mountain trip ", type: "trip", start: "", end: "" };

it("allows a trip without dates and trims the group name", () => {
  expect(groupFormSchema.parse(trip).name).toBe("Mountain trip");
});

it.each([
  ["2026-02-29", "2026-03-01"],
  ["2026-01-01", ""],
  ["", "2026-02-01"],
  ["2026-05-02", "2026-05-01"],
  ["0000-01-01", "0000-01-01"],
])("rejects invalid trip dates %s to %s", (start, end) => {
  expect(groupFormSchema.safeParse({ ...trip, start, end }).success).toBe(false);
});

it("allows a one-day trip on a leap day", () => {
  expect(
    groupFormSchema.safeParse({ ...trip, start: "2028-02-29", end: "2028-02-29" }).success,
  ).toBe(true);
});

it.each(["   ", "a".repeat(61)])("rejects invalid names", (name) => {
  expect(groupFormSchema.safeParse({ ...trip, name }).success).toBe(false);
});
