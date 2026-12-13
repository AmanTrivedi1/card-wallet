import { CARD_SCREEN_MESSAGES, getCardSubtitle } from "@/features/cards/cards.messages";
import type { CardColor, CardNetwork, CardType } from "@/features/cards/cards.types";
import { formatCardNumberPreview } from "@/features/cards/cards.utils";
import { CardFace } from "@/features/cards/components/card-face";

export type CardPreviewProps = {
  number: string;
  nameOnCard: string;
  expiry: string;
  network: CardNetwork;
  issuerName: string;
  cardName: string;
  cardType: CardType;
  color: CardColor;
  className?: string;
};

/** Live card artwork for the Add card screen, with placeholders while fields are empty. */
export function CardPreview({
  number,
  nameOnCard,
  expiry,
  network,
  issuerName,
  cardName,
  cardType,
  color,
  className,
}: CardPreviewProps) {
  return (
    <CardFace
      className={className}
      issuerName={issuerName.trim() || CARD_SCREEN_MESSAGES.issuerPlaceholder}
      subtitle={getCardSubtitle(cardName, cardType)}
      numberText={formatCardNumberPreview(number)}
      nameOnCard={nameOnCard.trim() || "Your name"}
      expiry={expiry || "MM/YY"}
      network={network}
      color={color}
    />
  );
}
