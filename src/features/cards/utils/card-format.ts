import { CARD_COLORS } from "@/features/cards/cards.constants";
import { CARD_TYPE_LABELS } from "@/features/cards/cards.messages";
import type { CardColor, CardSecrets, CardType } from "@/features/cards/cards.types";
import { formatExpiry } from "./card-expiry";
import { normalizeCardNumber } from "./card-number";

export function getCardSubtitle(cardName: string | null, cardType: CardType): string {
  const name = cardName?.trim();
  return name ? `${name} · ${CARD_TYPE_LABELS[cardType]}` : CARD_TYPE_LABELS[cardType];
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
