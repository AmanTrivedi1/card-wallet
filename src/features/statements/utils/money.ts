import { MAX_AMOUNT_PAISE } from "@/features/statements/statements.constants";
import type { TransactionDirection } from "@/features/statements/statements.types";

/** A printed amount with exactly two decimals: "1,299.00", "1,20,000.50" or "18062.61". */
export const AMOUNT_SOURCE = String.raw`(?:\d{1,3}(?:,\d{2,3})+|\d+)\.\d{2}`;

const PLAIN_AMOUNT = new RegExp(`^${AMOUNT_SOURCE}$`);
const CURRENCY = String.raw`(?:₹|Rs\.?|INR)?`;
const SIGNED_AMOUNT = new RegExp(
  String.raw`^(-)?\s*${CURRENCY}\s*(${AMOUNT_SOURCE})\s*(Dr|Cr|-)?$`,
  "i",
);
const AMOUNTS_IN_TEXT = new RegExp(
  String.raw`(^|[^\d.,])(-)?${CURRENCY}\s*(${AMOUNT_SOURCE})(?![\d.])(?:\s*(Dr|Cr)(?![a-z]))?`,
  "gi",
);

/** Unsigned paise plus the side printed next to it, if any. */
export type SignedAmount = {
  paise: number;
  side: TransactionDirection | null;
};

const rupeeFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
});

/**
 * Converts a printed amount such as "1,20,000.50" into whole paise without
 * floating point. Returns `null` for anything that is not a plain amount.
 */
export function parseAmountToPaise(text: string): number | null {
  const trimmed = text.trim();
  if (!PLAIN_AMOUNT.test(trimmed)) {
    return null;
  }

  const [rupees = "", decimals = ""] = trimmed.replaceAll(",", "").split(".");
  const paise = Number(rupees) * 100 + Number(decimals);

  return Number.isSafeInteger(paise) && paise <= MAX_AMOUNT_PAISE ? paise : null;
}

const toSide = (marker: string | undefined): TransactionDirection | null => {
  const normalized = marker?.toLowerCase();
  if (normalized === "cr" || normalized === "-") {
    return "credit";
  }
  return normalized === "dr" ? "debit" : null;
};

/** "1,299.00 Dr", "₹2.00 Cr", "-500.00" or "500.00-". A minus sign means a credit. */
export function parseSignedAmount(text: string): SignedAmount | null {
  const match = SIGNED_AMOUNT.exec(text.trim());
  const paise = match ? parseAmountToPaise(match[2]!) : null;
  if (!match || paise === null) {
    return null;
  }

  return { paise, side: match[1] ? "credit" : toSide(match[3]) };
}

/** Every amount in a line of text, left to right, with its Dr/Cr marker when printed. */
export function findAmounts(text: string): SignedAmount[] {
  const amounts: SignedAmount[] = [];
  for (const match of text.matchAll(AMOUNTS_IN_TEXT)) {
    const paise = parseAmountToPaise(match[3]!);
    if (paise !== null) {
      amounts.push({ paise, side: match[2] ? "credit" : toSide(match[4]) });
    }
  }
  return amounts;
}

/** Positive for amounts owed to the bank (Dr or unmarked), negative for credit balances. */
export function toBalancePaise({ paise, side }: SignedAmount): number {
  return side === "credit" ? -paise : paise;
}

export function formatPaise(paise: number): string {
  return rupeeFormatter.format(paise / 100);
}
