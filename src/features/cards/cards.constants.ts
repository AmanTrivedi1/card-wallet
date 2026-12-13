/** Card networks the app recognizes. Must match the `network` check in the migration. */
export const CARD_NETWORKS = [
  "visa",
  "mastercard",
  "rupay",
  "amex",
  "diners",
  "discover",
  "jcb",
  "maestro",
  "unionpay",
  "other",
] as const;

export const CARD_TYPES = ["credit", "debit"] as const;

/** Card art themes, mapped to the card-* color tokens in global.css. */
export const CARD_COLORS = ["graphite", "gold", "jade", "navy", "plum"] as const;

export const DEFAULT_CARD_COLOR = "graphite";
export const DEFAULT_REMINDER_DAYS_BEFORE = 2;
export const MAX_REMINDER_DAYS_BEFORE = 30;
export const MAX_ISSUER_NAME_LENGTH = 60;
export const MAX_CARD_NAME_LENGTH = 60;
export const MAX_NAME_ON_CARD_LENGTH = 26;

/** Format version of the encrypted payload, stored in `schema_version`. */
export const CARD_PAYLOAD_VERSION = 1;

/** Quick-pick bill days on the Add card screen (design 08); "Other" allows any day. */
export const BILL_DAY_PRESETS = [3, 5, 17, 22] as const;

/** "Remind me N days before" choices on the card form. */
export const REMINDER_DAY_PRESETS = [1, 2, 3, 5] as const;

/** How long a revealed card number and CVV stay visible on card details. */
export const REVEAL_TIMEOUT_MS = 30_000;

/** Bill reminders: how many upcoming reminders to schedule per card, and at what hour. */
export const REMINDERS_PER_CARD = 3;
export const REMINDER_HOUR = 10;
