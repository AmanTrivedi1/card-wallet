import { CURRENCIES, type Currency } from "./currencies";

/** The most one entry can hold, in the smallest unit of its currency. */
export const MAX_AMOUNT = 100_000_000_000;
const indianNumber = new Intl.NumberFormat("en-IN");
const worldNumber = new Intl.NumberFormat("en-US");

export function toDecimalText(value: number, digits: number) {
  const scale = 10 ** digits;
  const whole = String(Math.floor(value / scale));
  return digits ? whole + "." + String(value % scale).padStart(digits, "0") : whole;
}

/** Reads typed text without rounding. Returns null when it has too many decimals or is too large. */
export function parseDecimal(input: string, digits: number, limit = MAX_AMOUNT) {
  const text = input.trim();
  if (!/^\d+(\.\d+)?$/.test(text)) return null;
  const [whole = "", fraction = ""] = text.split(".");
  if (fraction.length > digits) return null;
  const value = Number(whole + fraction.padEnd(digits, "0"));
  return value <= limit ? value : null;
}

export function toAmountInput(amount: number, currency: Currency) {
  return toDecimalText(amount, CURRENCIES[currency].digits);
}

export function parseAmount(input: string, currency: Currency, limit?: number) {
  return parseDecimal(input, CURRENCIES[currency].digits, limit);
}

/** Leaves out the decimals of a whole amount, such as ₹500 or KWD 1.250. */
export function formatMoney(amount: number, currency: Currency) {
  const { symbol, digits } = CURRENCIES[currency];
  const [whole, fraction = ""] = toDecimalText(Math.abs(amount), digits).split(".");
  const grouping = currency === "INR" ? indianNumber : worldNumber;
  const sign = amount < 0 ? "-" : "";
  const label = symbol === currency ? symbol + " " : symbol;
  const decimals = Number(fraction) ? "." + fraction : "";
  return sign + label + grouping.format(Number(whole)) + decimals;
}
