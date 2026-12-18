import type { BinInfo, CardType } from "@/features/cards/cards.types";

type BinPrefillValues = {
  issuerName: string;
  cardName: string;
  cardType: CardType;
};

/** Only fields owned by the lookup may be replaced or cleared on a BIN change. */
export function getBinPrefill(
  binInfo: BinInfo | null,
  current: BinPrefillValues,
  protectedFields: Partial<Record<keyof BinPrefillValues, boolean>>,
): Partial<BinPrefillValues> {
  const prefill: Partial<BinPrefillValues> = {};
  const issuerName = binInfo?.issuerName ? cleanIssuerName(binInfo.issuerName) : "";
  const cardName = binInfo?.cardLevel ?? "";
  const cardType = binInfo?.cardType ?? "credit";

  if (!protectedFields.issuerName && current.issuerName !== issuerName)
    prefill.issuerName = issuerName;
  if (!protectedFields.cardName && current.cardName !== cardName) prefill.cardName = cardName;
  if (!protectedFields.cardType && current.cardType !== cardType) prefill.cardType = cardType;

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
