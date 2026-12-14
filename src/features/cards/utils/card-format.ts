import { CARD_COLORS } from "@/features/cards/cards.constants";
import type { CardColor, CardSecrets } from "@/features/cards/cards.types";
import { formatExpiry } from "./card-expiry";
import { normalizeCardNumber } from "./card-number";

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
