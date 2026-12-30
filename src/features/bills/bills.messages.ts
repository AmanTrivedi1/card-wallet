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
  billLine: (lastFour: string, dayMonth: string | null) =>
    ["•• " + lastFour, dayMonth].filter(Boolean).join(" · "),
  openBill: (cardTitle: string, dayMonth: string, amount: string | null, isPaid: boolean) =>
    [cardTitle, `bill on ${dayMonth}`, amount, isPaid ? "paid" : null].filter(Boolean).join(", "),
  paid: "Paid",
  nextBill: (dayMonth: string) => `next ${dayMonth}`,
  togglePaid: (cardTitle: string, isPaid: boolean) =>
    `Mark ${cardTitle} bill as ${isPaid ? "not paid" : "paid"}`,
  payTitleStart: "paid this ",
  payTitleAccent: "bill",
  payTitleEnd: "?",
  payBody: (cardLabel: string, amount: string | null, hasReminder: boolean) =>
    [cardLabel, amount, hasReminder ? "We’ll stop this bill’s reminder." : null]
      .filter(Boolean)
      .join("\n"),
  markPaid: "Mark as paid",
  notYet: "Not yet",
  payFailed: "Couldn’t mark this bill as paid. Check your internet and try again.",
  undoFailed: "Couldn’t undo that. Check your internet and try again.",
  reminderTitle: "Bill reminders",
  reminderInfo: (days: number | "mixed") =>
    days === "mixed"
      ? "Reminders go out before each bill date, as set on each card."
      : days === 0
        ? "Reminders go out on the day of each bill date."
        : `Reminders go out ${days} ${days === 1 ? "day" : "days"} before each bill date.`,
  reminderBlocked: "Notifications are off, so reminders can’t reach you.",
  openSettings: "Open settings",
  reminderNone: "No reminders are on. Turn them on from a card’s Edit screen.",
  emptyTitle: "no bill ",
  emptyAccent: "dates",
  emptyBody:
    "Open a credit card and choose Edit to set its bill date, or repeat an expense in Split.",
  noCardsBody:
    "Add a credit card with its bill date to see it here, or repeat an expense in Split.",
  openCards: "Open your cards",
} as const;
