import { planSharedReminders } from "@/features/split/recurring/utils/shared-reminders";

const now = new Date(2026, 11, 23, 9, 0);
const bill = {
  frequency: "monthly",
  anchor_on: "2026-12-31",
  next_on: "2027-01-31",
  isMine: true,
} as const;
const dueDates = (overrides: object) =>
  planSharedReminders([{ ...bill, ...overrides }], now).map((item) => item.dueDate.toDateString());

it("reminds a day before without naming the bill", () => {
  expect(planSharedReminders([bill], now)[0]).toEqual({
    fireAt: new Date(2027, 0, 30, 10),
    dueDate: new Date(2027, 0, 31),
    title: "Card Wallet",
    body: "Shared bill due tomorrow · 31 Jan",
  });
});

it.each([
  ["monthly", "2027-01-31", ["Sun Jan 31 2027", "Sun Feb 28 2027", "Wed Mar 31 2027"]],
  ["weekly", "2026-12-28", ["Mon Dec 28 2026", "Mon Jan 04 2027", "Mon Jan 11 2027"]],
  ["biweekly", "2026-12-28", ["Mon Dec 28 2026", "Mon Jan 11 2027", "Mon Jan 25 2027"]],
  ["yearly", "2027-12-31", ["Fri Dec 31 2027", "Sun Dec 31 2028", "Mon Dec 31 2029"]],
])("follows the server dates for a %s bill", (frequency, next_on, expected) => {
  expect(dueDates({ frequency, next_on })).toEqual(expected);
});

it("skips past reminders and bills the user is not part of", () => {
  expect(dueDates({ frequency: "weekly", next_on: "2026-12-23" })).toHaveLength(2);
  expect(dueDates({ isMine: false })).toEqual([]);
});
