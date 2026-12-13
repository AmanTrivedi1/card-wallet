import cardValidator from "card-validator";
import { CARD_COLORS } from "./cards.constants";
import type {
  BinInfo,
  CardColor,
  CardNetwork,
  CardSecrets,
  CardType,
  PaymentCard,
} from "./cards.types";

cardValidator.creditCardType.addCard({
  niceType: "RuPay",
  type: "rupay",
  patterns: [[508500, 508999], [606985, 607984], [608001, 608500], [652150, 653149], 81, 82],
  gaps: [4, 8, 12],
  lengths: [16],
  code: { name: "CVV", size: 3 },
});

/** card-validator type names → our network names. */
const NETWORK_BY_TYPE: Record<string, CardNetwork> = {
  visa: "visa",
  mastercard: "mastercard",
  rupay: "rupay",
  "american-express": "amex",
  "diners-club": "diners",
  discover: "discover",
  jcb: "jcb",
  maestro: "maestro",
  unionpay: "unionpay",
};

const DEFAULT_GAPS = [4, 8, 12];
const DEFAULT_CVV_LENGTH = 3;
const MAX_CARD_NUMBER_LENGTH = 19;
const PREVIEW_CARD_NUMBER_LENGTH = 16;

// ─── Card numbers ────────────────────────────────────────────────────────────

/** Keeps only digits: "4111 1111-1111" → "411111111111". Also used for CVV and day inputs. */
export function keepDigits(value: string): string {
  return value.replace(/\D/g, "");
}

export function normalizeCardNumber(value: string): string {
  return keepDigits(value);
}

export function getBinPrefix(number: string): string | null {
  const digits = normalizeCardNumber(number);

  if (digits.length >= 8) {
    return digits.slice(0, 8);
  }

  return digits.length >= 6 ? digits.slice(0, 6) : null;
}

function cardInfo(number: string) {
  return cardValidator.number(normalizeCardNumber(number)).card;
}

/** The network a (possibly partial) number belongs to, or "other". */
export function detectNetwork(number: string): CardNetwork {
  const info = cardInfo(number);
  return (info && NETWORK_BY_TYPE[info.type]) ?? "other";
}

/** True for a complete number that passes the length and Luhn checks. */
export function isValidCardNumber(number: string): boolean {
  return cardValidator.number(normalizeCardNumber(number)).isValid;
}

/** Digits the CVV must have for this number's network (4 for Amex, otherwise 3). */
export function getCvvLength(number: string): number {
  return cardInfo(number)?.code.size ?? DEFAULT_CVV_LENGTH;
}

/** Longest length allowed for this number's network. */
export function getMaxCardNumberLength(number: string): number {
  const lengths = cardInfo(number)?.lengths;
  return lengths ? Math.max(...lengths) : MAX_CARD_NUMBER_LENGTH;
}

/** Characters allowed in the formatted number input: the longest number plus its spaces. */
export function getFormattedCardNumberMaxLength(number: string): number {
  const maxDigits = getMaxCardNumberLength(number);
  const gaps = cardInfo(number)?.gaps ?? DEFAULT_GAPS;
  return maxDigits + gaps.filter((gap) => gap < maxDigits).length;
}

/** Inserts a space before each gap position: groupDigits("41111111", [4]) → "4111 1111". */
function groupDigits(characters: string, gaps: number[]): string {
  return characters
    .split("")
    .map((character, index) => (gaps.includes(index) ? ` ${character}` : character))
    .join("");
}

/** Groups digits the way the network prints them: "4111 1111 1111 1111", Amex "3782 822463 10005". */
export function formatCardNumber(number: string): string {
  const digits = normalizeCardNumber(number);
  return groupDigits(digits, cardInfo(digits)?.gaps ?? DEFAULT_GAPS);
}

/**
 * The live preview: typed digits, then bullets for the rest, grouped like the
 * network prints it ("4111 11•• •••• ••••"). Uses the network's usual length
 * (16 when allowed, otherwise its shortest).
 */
export function formatCardNumberPreview(number: string): string {
  const digits = normalizeCardNumber(number);
  const info = cardInfo(digits);
  const lengths = info?.lengths ?? [PREVIEW_CARD_NUMBER_LENGTH];
  const usualLength = lengths.includes(PREVIEW_CARD_NUMBER_LENGTH)
    ? PREVIEW_CARD_NUMBER_LENGTH
    : Math.min(...lengths);
  const characters = digits.padEnd(Math.max(digits.length, usualLength), "•");
  return groupDigits(characters, info?.gaps ?? DEFAULT_GAPS);
}

/** "•••• •••• •••• 1111" for the full masked number on a card face. */
export function maskCardNumberLong(lastFour: string): string {
  return `•••• •••• •••• ${lastFour}`;
}

/** "•••• 1111" for lists and masked views. */
export function maskCardNumber(lastFour: string): string {
  return `•••• ${lastFour}`;
}

export function getLastFour(number: string): string {
  return normalizeCardNumber(number).slice(-4);
}

// ─── BIN pre-fill ────────────────────────────────────────────────────────────

type BinPrefillField = "issuerName" | "cardName" | "cardType";

type BinPrefillValues = {
  issuerName: string;
  cardName: string;
  cardType: CardType;
};

/** BIN lookup values for the fields the user hasn't edited (text fields: only when empty). */
export function getBinPrefill(
  binInfo: BinInfo | null,
  currentValues: BinPrefillValues,
  dirtyFields: Partial<Record<BinPrefillField, boolean>>,
): Partial<BinPrefillValues> {
  if (!binInfo) {
    return {};
  }

  const prefill: Partial<BinPrefillValues> = {};

  if (!dirtyFields.issuerName && !currentValues.issuerName && binInfo.issuerName) {
    prefill.issuerName = cleanIssuerName(binInfo.issuerName);
  }
  if (!dirtyFields.cardName && !currentValues.cardName && binInfo.cardLevel) {
    prefill.cardName = binInfo.cardLevel;
  }
  if (!dirtyFields.cardType && binInfo.cardType) {
    prefill.cardType = binInfo.cardType;
  }

  return prefill;
}

// ─── Expiry ──────────────────────────────────────────────────────────────────

/** "08/29" or "0829" → { month: 8, year: 2029 }. Null when it isn't a real month. */
export function parseExpiry(value: string): { month: number; year: number } | null {
  const match = value.replace(/\s/g, "").match(/^(\d{2})\/?(\d{2})$/);
  if (!match) {
    return null;
  }
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  return month >= 1 && month <= 12 ? { month, year } : null;
}

/** A card is valid through the last day of its expiry month. */
export function isExpired(month: number, year: number, today = new Date()): boolean {
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;
  return year < currentYear || (year === currentYear && month < currentMonth);
}

/** { 8, 2029 } → "08/29". */
export function formatExpiry(month: number, year: number): string {
  return `${String(month).padStart(2, "0")}/${String(year % 100).padStart(2, "0")}`;
}

/** Adds the slash while typing: "082" → "08/2". */
export function formatExpiryInput(value: string): string {
  const digits = keepDigits(value).slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

// ─── Due dates ───────────────────────────────────────────────────────────────

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** The date a monthly due day falls on in a given month (month index may overflow into later years). */
export function dueDateIn(year: number, monthIndex: number, dueDay: number): Date {
  // Short months: a due day of 31 falls on the month's last day.
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();
  return new Date(year, monthIndex, Math.min(dueDay, lastDay));
}

/** The next date (today or later) a monthly due day falls on. */
export function getNextDueDate(dueDay: number, today = new Date()): Date {
  const start = startOfDay(today);
  const thisMonth = dueDateIn(start.getFullYear(), start.getMonth(), dueDay);
  return thisMonth >= start
    ? thisMonth
    : dueDateIn(start.getFullYear(), start.getMonth() + 1, dueDay);
}

/** Whole days from today until the date (0 = today). */
export function daysUntil(date: Date, today = new Date()): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((startOfDay(date).getTime() - startOfDay(today).getTime()) / msPerDay);
}

/** Formats a day of the month as an English ordinal (for example, 21st). */
export function formatOrdinal(day: number): string {
  const remainder = day % 100;
  if (remainder >= 11 && remainder <= 13) {
    return `${day}th`;
  }

  switch (day % 10) {
    case 1:
      return `${day}st`;
    case 2:
      return `${day}nd`;
    case 3:
      return `${day}rd`;
    default:
      return `${day}th`;
  }
}

/** "today", "tomorrow" or "in 4 days". */
export function formatDaysUntil(days: number): string {
  if (days <= 0) {
    return "today";
  }
  return days === 1 ? "tomorrow" : `in ${days} days`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const FULL_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** 13 Dec 2026 → "December 2026". */
export function formatMonthYear(date: Date): string {
  return `${FULL_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/** 17 Dec 2026 → "17 Dec". */
export function formatDayMonth(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

/** Month abbreviation for a date: "Dec". */
export function formatShortMonth(date: Date): string {
  return MONTHS[date.getMonth()]!;
}

export type UpcomingBill = {
  card: PaymentCard;
  dueDate: Date;
  daysUntil: number;
};

/** Credit cards with a bill day, by next due date (soonest first). */
export function getUpcomingBills(cards: PaymentCard[], today = new Date()): UpcomingBill[] {
  return cards
    .filter((card) => card.cardType === "credit" && card.dueDay !== null)
    .map((card) => {
      const dueDate = getNextDueDate(card.dueDay!, today);
      return { card, dueDate, daysUntil: daysUntil(dueDate, today) };
    })
    .sort((a, b) => a.daysUntil - b.daysUntil);
}

/** The credit card with the soonest bill, or null when no card has a bill day. */
export function getUpcomingBill(cards: PaymentCard[], today = new Date()): UpcomingBill | null {
  return getUpcomingBills(cards, today)[0] ?? null;
}

/**
 * The reminder lead time shared by every bill with a reminder: a number of days,
 * "mixed" when cards differ, or null when no bill has a reminder.
 */
export function getSharedReminderDays(cards: PaymentCard[]): number | "mixed" | null {
  const days = new Set(
    cards
      .filter((card) => card.cardType === "credit" && card.dueDay !== null && card.reminderEnabled)
      .map((card) => card.reminderDaysBefore),
  );
  if (days.size === 0) {
    return null;
  }
  return days.size === 1 ? [...days][0]! : "mixed";
}

// ─── Display helpers ─────────────────────────────────────────────────────────

/** Bank abbreviations kept in capitals when tidying names. */
const BANK_ACRONYMS = new Set([
  "SBI",
  "HDFC",
  "ICICI",
  "IDFC",
  "IDBI",
  "AU",
  "RBL",
  "HSBC",
  "DBS",
  "UCO",
  "PNB",
  "BOB",
]);

/**
 * Turns a legal issuer name from the BIN lookup into a short display name:
 * "SBI CARDS AND PAYMENT SERVICES LIMITED" → "SBI Card", "AXIS BANK LTD." → "Axis Bank".
 */
export function cleanIssuerName(name: string): string {
  const cleaned = name
    .replace(/\bcards?\s+and\s+payment\s+services\b/gi, "Card")
    .replace(/\b(limited|ltd\.?|pvt\.?|private)(?=\s|$)/gi, "")
    .replace(/^the\s+/i, "")
    .replace(/\s+/g, " ")
    .trim();

  return cleaned
    .split(" ")
    .map((word) => {
      const upper = word.toUpperCase();
      return BANK_ACRONYMS.has(upper) ? upper : upper.charAt(0) + word.slice(1).toLowerCase();
    })
    .join(" ");
}

/** A color for a new card: the first one not used yet, so cards look different. */
export function pickNextCardColor(usedColors: CardColor[]): CardColor {
  return (
    CARD_COLORS.find((color) => !usedColors.includes(color)) ??
    CARD_COLORS[usedColors.length % CARD_COLORS.length]!
  );
}

export type CardDetailField = "number" | "cvv" | "expiry";

/** The text copied for each quick-copy button: digits only, the CVV, or MM/YY. */
export function getCardDetailValue(secrets: CardSecrets, field: CardDetailField): string {
  switch (field) {
    case "number":
      return normalizeCardNumber(secrets.number);
    case "cvv":
      return secrets.cvv;
    case "expiry":
      return formatExpiry(secrets.expiryMonth, secrets.expiryYear);
  }
}
