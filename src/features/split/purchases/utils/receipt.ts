import { toIsoDate } from "@/utils/date";
import { deriveSubkey, keyedHash } from "@/features/vault/security/vault-crypto";
import { PURCHASE_SOURCE_PURPOSE } from "@/features/statements/statements.constants";

export type ReceiptLine = { text: string; height: number };

export type Receipt = {
  name: string | null;
  amountsPaise: number[];
  date: string;
  reference: string;
};

const AMOUNT_ONLY = /^([^\d]{0,4}?)\s*(\d[\d,]*(?:\.\d{1,2})?)(?:\/-)?$/;
const MARKED_AMOUNT = /(?:₹|\brs\.?|\binr)\s*(\d[\d,]*(?:\.\d{1,2})?)/i;
const MASKED_OR_TIME = /[x*•:]/i;
const LONGEST_AMOUNT = 9;
const RUPEE_LOOKALIKE = /^[1237](?=[1-9])/;
const PAID_TO = /^(?:(?:paid|sent|transferred|payment)\b.*\s)?to:?$/i;
const PAID_TO_NAME =
  /\b(?:paid|sent|transferred)\b.*?\bto:?\s+([a-z].*?)(?=\s+(?:on|via|from|using|for|upi)\b|\s*[.,\d@(]|$)/i;
/** The name is shared with the group, so a phone number, UPI ID or transaction ID never counts as one. */
const NAME = /^(?=.*[a-z]{3})(?!.*(?:@|\d{5}))/i;
const PHONEPE_ID = /\bT\d{15,}\b/;
/** Twelve digits, but not an Indian phone number, which repeats for every payment to that person. */
const UPI_ID = /\b(?!91[6-9])\d{12}\b/;
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const DAY_FIRST = /\b(\d{1,2})\s+([a-z]{3})[a-z]*,?\s+(20\d{2})\b/i;
const MONTH_FIRST = /\b([a-z]{3})[a-z]*\s+(\d{1,2}),?\s+(20\d{2})\b/i;

const toPaise = (digits: string) => Math.round(Number(digits.replaceAll(",", "")) * 100);

function findAmounts(lines: ReceiptLine[]): number[] {
  const readings = lines.flatMap(({ text, height }) => {
    const marked = MARKED_AMOUNT.exec(text)?.[1];
    if (marked) return [{ digits: marked, height, isMarked: true }];
    const [, mark = "", digits] = AMOUNT_ONLY.exec(text) ?? [];
    if (!digits || MASKED_OR_TIME.test(mark)) return [];
    if (digits.length > LONGEST_AMOUNT && !/[,.]/.test(digits)) return [];
    return [{ digits, height, isMarked: mark.trim() !== "" }];
  });
  const [largest] = [...readings].sort((a, b) => b.height - a.height);
  if (!largest || !toPaise(largest.digits)) return [];

  const amount = toPaise(largest.digits);
  const isConfirmed = readings.some(
    ({ digits, isMarked }) => isMarked && toPaise(digits) === amount,
  );
  if (isConfirmed || !RUPEE_LOOKALIKE.test(largest.digits)) return [amount];
  return [amount, toPaise(largest.digits.slice(1))];
}

function findName(lines: ReceiptLine[]): string | null {
  const label = lines.findIndex(({ text }) => PAID_TO.test(text));
  const below = lines.slice(label + 1).find(({ text }) => NAME.test(text));
  if (label >= 0 && below) return below.text;
  for (const { text } of lines) {
    const name = PAID_TO_NAME.exec(text)?.[1];
    if (name) return name;
  }
  return null;
}

function findDate(text: string, today: Date): string {
  const dayFirst = DAY_FIRST.exec(text);
  const monthFirst = MONTH_FIRST.exec(text);
  const [day, month, year] = dayFirst
    ? [dayFirst[1], dayFirst[2], dayFirst[3]]
    : [monthFirst?.[2], monthFirst?.[1], monthFirst?.[3]];
  const monthIndex = MONTHS.indexOf(month?.toLowerCase() ?? "");
  const date = new Date(Number(year), monthIndex, Number(day));
  const isReal = monthIndex >= 0 && date.getDate() === Number(day) && date <= today;
  return toIsoDate(isReal ? date : today);
}

export function parseReceipt(lines: ReceiptLine[], today: Date): Receipt {
  const clean = lines.map((line) => ({ ...line, text: line.text.replace(/\s+/g, " ").trim() }));
  const text = clean.map((line) => line.text).join("\n");
  return {
    name: findName(clean),
    amountsPaise: findAmounts(clean),
    date: findDate(text, today),
    reference: (PHONEPE_ID.exec(text) ?? UPI_ID.exec(text))?.[0] ?? today.toISOString(),
  };
}

export function receiptSource(vaultKey: Uint8Array, { reference }: Receipt): string {
  const key = deriveSubkey(vaultKey, PURCHASE_SOURCE_PURPOSE);
  return keyedHash(key, JSON.stringify(["receipt", reference]));
}
