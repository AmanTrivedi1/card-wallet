export const NOTIFICATION_MESSAGES = {
  title: "Notifications",
  on: "On",
  off: "Off",
  hint: "When someone else makes a change in Split.",
  kinds: {
    expenses: { label: "Expenses", description: "Added, edited, deleted or refunded" },
    comments: { label: "Comments", description: "On expenses in your groups" },
    payments: { label: "Payments", description: "Recorded or reversed" },
  },
  blocked: "Know when a friend adds an expense or pays you back.",
  allow: "Allow notifications",
  close: "Close notifications",
  loadError: "Couldn’t load your choices. Try again in a moment.",
  saveFailed: "Couldn’t save your choice. Check your connection and try again.",
  mute: "Mute notifications",
  muteHint: "Only for you",
} as const;
