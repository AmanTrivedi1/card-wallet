import type { BinInfo, CardType } from "@/features/cards/cards.types";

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
