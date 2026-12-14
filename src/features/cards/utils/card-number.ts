import cardValidator from "card-validator";
import type { CardNetwork } from "@/features/cards/cards.types";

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
