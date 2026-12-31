import { CardFace } from "./card-face";
import { getCardSubtitle } from "@/features/cards/utils/card-format";
import { CARD_SCREEN_MESSAGES } from "@/features/cards/cards.messages";
import type { CardNetwork, CardType } from "@/features/cards/cards.types";
import { formatCardNumberPreview } from "@/features/cards/utils/card-number";

export type CardPreviewProps = {
  number: string;
  nameOnCard: string;
  expiry: string;
  network: CardNetwork;
  issuerName: string;
  cardName: string;
  cardType: CardType;
  className?: string;
};

export function CardPreview({
  number,
  nameOnCard,
  expiry,
  network,
  issuerName,
  cardName,
  cardType,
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
    />
  );
}
