import type { CardType } from "./cards.types";
import { MAX_ISSUER_NAME_LENGTH, MAX_NAME_ON_CARD_LENGTH } from "./cards.constants";

export const CARD_TYPE_LABELS: Record<CardType, string> = { credit: "Credit", debit: "Debit" };

export const CARD_VALIDATION_MESSAGES = {
  numberRequired: "Enter the card number.",
  numberInvalid: "This card number isn’t valid. Check it for typos.",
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
  refreshFailed: "Couldn’t refresh. These details may be out of date.",
  loadFailed: "Couldn’t load your cards. Try again in a moment.",
  saveFailed: "Couldn’t save this card. Check your connection and try again.",
  deleteFailed: "Couldn’t remove this card. Check your connection and try again.",
  copyFailed: "Couldn’t copy this detail. Try again.",
  decryptFailed: "Couldn’t open this card’s details. Lock and unlock your vault, then try again.",
} as const;

export const CARD_TOAST_MESSAGES = { updated: "Card updated", removed: "Card removed" } as const;

export const CARD_SCREEN_MESSAGES = {
  openingSavedCard: "Opening your saved card…",
  cardUnavailableTitle: "Card unavailable",
  cardNotFoundTitle: "Card not found",
  cardNotFound: "This card isn’t in your vault.",
  backToCards: "Back to my cards",
  lookingUpBank: "Looking up your bank…",
  issuerPlaceholder: "Your bank",
  encryptedBeforeSave: "Encrypted before it’s saved",
  savedSummary: (cardTitle: string, lastFour: string) =>
    `${cardTitle} •• ${lastFour} is now in your vault.`,
  reminderSummary: (daysBefore: number, dueDayOrdinal: string) =>
    ` We’ll remind you ${daysBefore} ${daysBefore === 1 ? "day" : "days"} before the ${dueDayOrdinal} every month.`,
} as const;

export const CARD_DESIGN_MESSAGES = {
  title: "Which card is it?",
  seeAll: "See all",
  notHere: "My card isn’t here",
  hint: (count: number) => `${count} cards. Pick the one in your hand.`,
  search: "Search cards",
  noMatchTitle: "no ",
  noMatchAccent: "match",
  noMatch: "We don’t have this card yet. You can use the plain card instead.",
  pickOne: "Pick a card",
  use: (name: string) => `Use ${name}`,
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
  copied: (fieldLabel: string) => `${fieldLabel} copied`,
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
  importStatement: "Import statement",
  removeCard: "Remove card",
  removeTitleStart: "remove this ",
  removeTitleAccent: "card",
  removeTitleEnd: "?",
  removeBody: (cardTitle: string, lastFour: string) =>
    `${cardTitle} •• ${lastFour} will be deleted from your vault. This can’t be undone.`,
  removeCreditBody: (cardTitle: string, lastFour: string) =>
    `${cardTitle} •• ${lastFour} will be deleted from your vault, along with its saved statements and statement password. This can’t be undone.`,
  removeConfirm: "Remove",
  cancel: "Cancel",
  hidden: "••••",
} as const;

export const NFC_MESSAGES = {
  scanLabel: "Scan with NFC",
  manual: "Enter manually",
  retry: "Try again",
  settings: "Open settings",
  scanning: { title: "Ready to scan", message: "Hold your card against the back of your phone." },
  disabled: {
    title: "Turn on NFC",
    message: "Enable NFC in your device settings to scan your card.",
  },
  failed: {
    title: "Couldn’t read card",
    message: "Hold the card still and try again, or enter the details manually.",
  },
} as const;
