import { CardFace } from "./card-face";
import type { PaymentCard } from "@/features/cards/cards.types";
import { formatDayMonth, getNextUnpaidDueDate } from "@/utils/date";
import { CARD_HOME_MESSAGES } from "@/features/cards/cards.messages";
import { getCardSubtitle } from "@/features/cards/utils/card-format";
import { maskCardNumberLong } from "@/features/cards/utils/card-number";
import { useCardFaceDetails } from "@/features/cards/hooks/use-card-face-details";

export type CardListItemProps = { card: PaymentCard; onPress: () => void };

export function CardListItem({ card, onPress }: CardListItemProps) {
  const { nameOnCard, expiry } = useCardFaceDetails(card);
  const billDate =
    card.dueDay !== null
      ? formatDayMonth(getNextUnpaidDueDate(card.dueDay, card.paidDueDate))
      : undefined;

  return (
    <CardFace
      issuerName={card.issuerName}
      subtitle={getCardSubtitle(card.cardName, card.cardType)}
      numberText={maskCardNumberLong(card.lastFour)}
      nameOnCard={nameOnCard}
      expiry={expiry}
      network={card.network}
      designId={card.design}
      badge={billDate ? CARD_HOME_MESSAGES.billPill(billDate) : undefined}
      onPress={onPress}
      accessibilityLabel={CARD_HOME_MESSAGES.openCard(card.issuerName, card.lastFour)}
    />
  );
}
