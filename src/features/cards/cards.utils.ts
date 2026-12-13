import cardValidator from "card-validator";
import type { CardNetwork } from "./cards.types";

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

/** Keeps only digits: "4111 1111-1111" → "411111111111". */
export function normalizeCardNumber(value: string): string {
  return value.replace(/\D/g, "");
}

/** Returns the first 8 digits, or the first 6 once at least 6 are available. */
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

/** Longest length allowed for this number's network, for the input's maxLength. */
export function getMaxCardNumberLength(number: string): number {
  const lengths = cardInfo(number)?.lengths;
  return lengths ? Math.max(...lengths) : 19;
}

/** Groups digits the way the network prints them: "4111 1111 1111 1111", Amex "3782 822463 10005". */
export function formatCardNumber(number: string): string {
  const digits = normalizeCardNumber(number);
  const gaps = cardInfo(digits)?.gaps ?? DEFAULT_GAPS;
  let formatted = "";
  digits.split("").forEach((digit, index) => {
    if (gaps.includes(index)) {
      formatted += " ";
    }
    formatted += digit;
  });
  return formatted;
}

/** "•••• 1111" for lists and masked views. */
export function maskCardNumber(lastFour: string): string {
  return `•••• ${lastFour}`;
}

export function getLastFour(number: string): string {
  return normalizeCardNumber(number).slice(-4);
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
  const digits = value.replace(/\D/g, "").slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

// ─── Due dates ───────────────────────────────────────────────────────────────

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function dueDateIn(year: number, monthIndex: number, dueDay: number): Date {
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
