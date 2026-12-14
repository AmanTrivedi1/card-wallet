import { MAX_ISSUER_NAME_LENGTH, MAX_NAME_ON_CARD_LENGTH } from "./cards.constants";
import type { CardColor, CardType } from "./cards.types";

export const CARD_TYPE_LABELS: Record<CardType, string> = { credit: "Credit", debit: "Debit" };

export const CARD_COLOR_LABELS: Record<CardColor, string> = {
  graphite: "Graphite",
  gold: "Gold",
  jade: "Jade",
  navy: "Navy",
  plum: "Plum",
};

export function getCardSubtitle(cardName: string | null, cardType: CardType): string {
  const name = cardName?.trim();
  return name ? `${name} · ${CARD_TYPE_LABELS[cardType]}` : CARD_TYPE_LABELS[cardType];
}

export const CARD_VALIDATION_MESSAGES = {
  numberRequired: "Enter the card number.",
  numberInvalid: "This card number isn't valid. Check it for typos.",
  expiryRequired: "Enter the expiry date.",
  expiryInvalid: "Use the format MM/YY.",
  expiryPast: "This card has expired.",
  cvvRequired: "Enter the CVV.",
  cvvInvalid: (length: number) => `The CVV has ${length} digits.`,
  issuerRequired: "Enter the bank name.",
  issuerTooLong: `Use at most ${MAX_ISSUER_NAME_LENGTH} characters.`,
  nameOnCardTooLong: `Use at most ${MAX_NAME_ON_CARD_LENGTH} characters.`,
  dueDayInvalid: "Pick a day between 1 and 31.",
} as const;

export const CARD_ERROR_MESSAGES = {
  loadFailed: "We couldn't load your cards. Check your connection and try again.",
  saveFailed: "We couldn't save this card. Check your connection and try again.",
  deleteFailed: "We couldn't remove this card. Check your connection and try again.",
  decryptFailed:
    "We couldn't open this card's details. Lock and unlock your vault, then try again.",
} as const;

export const CARD_SCREEN_MESSAGES = {
  openingSavedCard: "Opening your saved card…",
  cardUnavailableTitle: "Card unavailable",
  cardNotFoundTitle: "Card not found",
  cardNotFound: "We couldn't find this card in your vault.",
  backToCards: "Back to my cards",
  lookingUpBank: "Looking up your bank…",
  cardColor: "Card color",
  issuerPlaceholder: "Your bank",
  encryptedBeforeSave: "Encrypted before it's saved",
  savedSummary: (cardTitle: string, lastFour: string) =>
    `${cardTitle} •• ${lastFour} is now in your vault.`,
  reminderSummary: (daysBefore: number, dueDayOrdinal: string) =>
    ` We'll remind you ${daysBefore} ${daysBefore === 1 ? "day" : "days"} before the ${dueDayOrdinal} every month.`,
  billDateSummary: (dueDayOrdinal: string) => `Bill date · ${dueDayOrdinal}`,
} as const;

export const CARD_HOME_MESSAGES = {
  cardsSaved: "Cards saved",
  nextBill: "Next bill",
  noBills: "None set",
  yourCards: "Your cards",
  tapToOpen: "tap a card to open",
  openCard: (issuerName: string, lastFour: string) => `Open ${issuerName} card ending ${lastFour}`,
  emptyTitleStart: "your vault is ",
  emptyTitleAccent: "empty",
  emptyBody:
    "Add your first credit card to keep its details safe and never miss a bill date again.",
  addCard: "Add a card",
  billPill: (dayMonth: string) => `bill on ${dayMonth}`,
  billTitle: (cardTitle: string) => `${cardTitle} bill`,
  reminderSet: (daysBefore: number) =>
    `Reminder set · ${daysBefore} ${daysBefore === 1 ? "day" : "days"} before`,
  noReminder: "No reminder set",
  loading: "Loading your cards…",
  testNotification: "Send test notification",
  testNotificationSent: "Test notification on its way",
  testNotificationSentBody: "Lock your phone or switch apps: it arrives in about 5 seconds.",
  notificationsOff: "Notifications are off",
  notificationsOffBody:
    "Allow notifications for Card Wallet in your phone settings to get bill reminders.",
} as const;

export const CARD_COPY_MESSAGES = {
  number: "Number",
  cvv: "CVV",
  expiry: "Expiry",
  copied: (fieldLabel: string) => `${fieldLabel} copied · clears in 30 s`,
  copyAction: (fieldLabel: string, lastFour: string) =>
    `Copy ${fieldLabel} of card ending ${lastFour}`,
} as const;

export const CARD_FORM_MESSAGES = {
  addTitleStart: "add a ",
  editTitleStart: "edit ",
  titleAccent: "card",
  saveCard: "Save card",
  saveChanges: "Save changes",
  reminder: "Reminder",
  reminderHint: "before the bill date",
  reminderOff: "Off",
  reminderDays: (days: number) => `${days} ${days === 1 ? "day" : "days"}`,
} as const;

export const CARD_DETAILS_MESSAGES = {
  titleStart: "card ",
  titleAccent: "details",
  reveal: "Show number & CVV",
  hide: "Hide details",
  revealHint: "Hides again after 30 seconds",
  cardNumber: "Card number",
  cvv: "CVV",
  expiry: "Expiry",
  nameOnCard: "Name on card",
  cardType: "Type",
  billDate: "Bill date",
  reminder: "Reminder",
  notSet: "Not set",
  reminderOff: "Off",
  reminderOn: (days: number) => `${days} ${days === 1 ? "day" : "days"} before`,
  dueDay: (ordinal: string) => `${ordinal} of every month`,
  editCard: "Edit card",
  removeCard: "Remove card",
  removeTitleStart: "remove this ",
  removeTitleAccent: "card",
  removeTitleEnd: "?",
  removeBody: (cardTitle: string, lastFour: string) =>
    `${cardTitle} •• ${lastFour} will be deleted from your vault. This can't be undone.`,
  removeConfirm: "Remove",
  cancel: "Cancel",
  hidden: "••••",
} as const;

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

export const NFC_MESSAGES = {
  scan: "Scan via NFC",
  manual: "Enter manually",
  retry: "Try again",
  settings: "Open settings",
  scanning: { title: "Ready to scan", message: "Hold your card against the back of your phone." },
  disabled: {
    title: "Turn on NFC",
    message: "Enable NFC in your device settings to scan your card.",
  },
  failed: {
    title: "Couldn't read card",
    message: "Hold the card still and try again, or enter the details manually.",
  },
} as const;
