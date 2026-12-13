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

export function detectNetwork(number: string): CardNetwork {
  const info = cardInfo(number);
  return (info && NETWORK_BY_TYPE[info.type]) ?? "other";
}

export function isValidCardNumber(number: string): boolean {
  return cardValidator.number(normalizeCardNumber(number)).isValid;
}

export function getCvvLength(number: string): number {
  return cardInfo(number)?.code.size ?? DEFAULT_CVV_LENGTH;
}

export function getMaxCardNumberLength(number: string): number {
  const lengths = cardInfo(number)?.lengths;
  return lengths ? Math.max(...lengths) : MAX_CARD_NUMBER_LENGTH;
}

export function getFormattedCardNumberMaxLength(number: string): number {
  const maxDigits = getMaxCardNumberLength(number);
  const gaps = cardInfo(number)?.gaps ?? DEFAULT_GAPS;
  return maxDigits + gaps.filter((gap) => gap < maxDigits).length;
}

function groupDigits(characters: string, gaps: number[]): string {
  return characters
    .split("")
    .map((character, index) => (gaps.includes(index) ? ` ${character}` : character))
    .join("");
}

export function formatCardNumber(number: string): string {
  const digits = normalizeCardNumber(number);
  return groupDigits(digits, cardInfo(digits)?.gaps ?? DEFAULT_GAPS);
}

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

export function maskCardNumberLong(lastFour: string): string {
  return `•••• •••• •••• ${lastFour}`;
}

export function maskCardNumber(lastFour: string): string {
  return `•••• ${lastFour}`;
}

export function getLastFour(number: string): string {
  return normalizeCardNumber(number).slice(-4);
}

type BinPrefillField = "issuerName" | "cardName" | "cardType";

type BinPrefillValues = {
  issuerName: string;
  cardName: string;
  cardType: CardType;
};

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

export function parseExpiry(value: string): { month: number; year: number } | null {
  const match = value.replace(/\s/g, "").match(/^(\d{2})\/?(\d{2})$/);
  if (!match) {
    return null;
  }
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  return month >= 1 && month <= 12 ? { month, year } : null;
}

export function isExpired(month: number, year: number, today = new Date()): boolean {
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;
  return year < currentYear || (year === currentYear && month < currentMonth);
}

export function formatExpiry(month: number, year: number): string {
  return `${String(month).padStart(2, "0")}/${String(year % 100).padStart(2, "0")}`;
}

export function formatExpiryInput(value: string): string {
  const digits = keepDigits(value).slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function dueDateIn(year: number, monthIndex: number, dueDay: number): Date {
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();
  return new Date(year, monthIndex, Math.min(dueDay, lastDay));
}

export function getNextDueDate(dueDay: number, today = new Date()): Date {
  const start = startOfDay(today);
  const thisMonth = dueDateIn(start.getFullYear(), start.getMonth(), dueDay);
  return thisMonth >= start
    ? thisMonth
    : dueDateIn(start.getFullYear(), start.getMonth() + 1, dueDay);
}

export function daysUntil(date: Date, today = new Date()): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((startOfDay(date).getTime() - startOfDay(today).getTime()) / msPerDay);
}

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

export function formatMonthYear(date: Date): string {
  return `${FULL_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatDayMonth(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

export function formatShortMonth(date: Date): string {
  return MONTHS[date.getMonth()]!;
}

export type UpcomingBill = {
  card: PaymentCard;
  dueDate: Date;
  daysUntil: number;
};

export function getUpcomingBills(cards: PaymentCard[], today = new Date()): UpcomingBill[] {
  return cards
    .filter((card) => card.cardType === "credit" && card.dueDay !== null)
    .map((card) => {
      const dueDate = getNextDueDate(card.dueDay!, today);
      return { card, dueDate, daysUntil: daysUntil(dueDate, today) };
    })
    .sort((a, b) => a.daysUntil - b.daysUntil);
}

export function getUpcomingBill(cards: PaymentCard[], today = new Date()): UpcomingBill | null {
  return getUpcomingBills(cards, today)[0] ?? null;
}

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

export function pickNextCardColor(usedColors: CardColor[]): CardColor {
  return (
    CARD_COLORS.find((color) => !usedColors.includes(color)) ??
    CARD_COLORS[usedColors.length % CARD_COLORS.length]!
  );
}

export type CardDetailField = "number" | "cvv" | "expiry";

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
