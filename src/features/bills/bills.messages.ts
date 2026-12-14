export const CARD_REMINDER_MESSAGES = {
  testTitle: "Card Wallet",
  testBody: "Test reminder: bill notifications are working.",
  title: (cardTitle: string, lastFour: string) => `${cardTitle} •• ${lastFour}`,
  body: (when: string, dayMonth: string) => `Bill due ${when} · ${dayMonth}`,
} as const;

export const CARD_BILLS_MESSAGES = {
  titleStart: "bill ",
  titleAccent: "dates",
  comingUp: "Coming up",
  daysLeft: (days: number) => (days === 0 ? "Today" : days === 1 ? "Tomorrow" : `${days} days`),
  billLine: (lastFour: string, dayMonth: string) => `•• ${lastFour} · ${dayMonth}`,
  openBill: (cardTitle: string, dayMonth: string) => `${cardTitle}, bill on ${dayMonth}`,
  reminderStart: "Reminders go out ",
  reminderDays: (days: number) =>
    days === 0 ? "on the day of" : `${days} ${days === 1 ? "day" : "days"} before`,
  reminderEnd: " each bill date",
  reminderMixed: "Reminders go out before each bill date, as set on each card.",
  reminderNone: "No reminders are on. Turn them on from a card's Edit screen.",
  emptyTitle: "No bill dates yet",
  emptyBody: "Give a credit card a bill date from its Edit screen and it will show up here.",
} as const;
