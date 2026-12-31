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

/** Bank cards are 85.60 × 53.98 mm (ISO/IEC 7810, ID-1). */
export const CARD_ASPECT_RATIO = 85.6 / 53.98;

export const DEFAULT_REMINDER_DAYS_BEFORE = 2;
export const MAX_REMINDER_DAYS_BEFORE = 30;
export const MAX_ISSUER_NAME_LENGTH = 60;
export const MAX_CARD_NAME_LENGTH = 60;
export const MAX_NAME_ON_CARD_LENGTH = 26;

export const CARD_PAYLOAD_VERSION = 1;

export const BILL_DAY_PRESETS = [3, 5, 17, 22] as const;

export const REMINDER_DAY_PRESETS = [1, 2, 3, 5] as const;

export const REVEAL_TIMEOUT_MS = 30_000;
