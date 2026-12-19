import { CARD_COLORS } from "@/features/cards/cards.constants";
import { CARD_TYPE_LABELS } from "@/features/cards/cards.messages";
import type { CardColor, CardSecrets, CardType, PaymentCard } from "@/features/cards/cards.types";
import { formatExpiry } from "./card-expiry";
import { normalizeCardNumber } from "./card-number";

export function getCardSubtitle(cardName: string | null, cardType: CardType): string {
  const name = cardName?.trim();
  return name ? `${name} · ${CARD_TYPE_LABELS[cardType]}` : CARD_TYPE_LABELS[cardType];
}

export function getCardTitle(card: Pick<PaymentCard, "issuerName" | "cardName">): string {
  return [card.issuerName, card.cardName].filter(Boolean).join(" ");
}

export function getCardLabel(
  card: Pick<PaymentCard, "issuerName" | "cardName" | "lastFour">,
): string {
  return `${getCardTitle(card)} •• ${card.lastFour}`;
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
