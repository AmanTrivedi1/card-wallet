export const CARD_REMINDER_MESSAGES = {
  testBody: "Test reminder: bill notifications are working.",
  title: "Card Wallet",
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
  reminderBlocked: "Notifications are off, so reminders can't reach you.",
  openSettings: "Open settings",
  reminderNone: "No reminders are on. Turn them on from a card's Edit screen.",
  emptyTitle: "no bill ",
  emptyAccent: "dates",
  emptyBody:
    "Open a credit card and choose Edit to set its bill date, or repeat an expense in Split.",
  noCardsBody:
    "Add a credit card with its bill date to see it here, or repeat an expense in Split.",
  openCards: "Open your cards",
} as const;
