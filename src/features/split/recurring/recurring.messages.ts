export const RECURRING_MESSAGES = {
  repeat: "Repeat",
  never: "Doesn’t repeat",
  frequencies: {
    weekly: "Every week",
    biweekly: "Every 2 weeks",
    monthly: "Every month",
    yearly: "Every year",
  },
  nextOn: (date: string) => `Next on ${date}`,
  futureOnly: "Changes apply to this bill and the ones after it. Earlier bills stay the same.",
  deleteHint: "The repeat stops too. Restoring the expense doesn’t turn it back on.",
  title: "Shared bills",
  hint: "Added and split automatically on each date. Upcoming bills aren’t in your balance yet.",
  loadFailed: "Couldn’t load shared bills. Check your connection and try again.",
  reminder: (when: string, dayMonth: string) => `Shared bill due ${when} · ${dayMonth}`,
} as const;
