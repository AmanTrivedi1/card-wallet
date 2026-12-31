import { CardFace } from "./card-face";
import { Text, View } from "react-native";
import { CopyButton } from "./copy-button";
import type { PaymentCard } from "@/features/cards/cards.types";
import { formatDayMonth, getNextUnpaidDueDate } from "@/utils/date";
import { maskCardNumberLong } from "@/features/cards/utils/card-number";
import { useCardFaceDetails } from "@/features/cards/hooks/use-card-face-details";
import { CARD_COPY_MESSAGES, CARD_HOME_MESSAGES } from "@/features/cards/cards.messages";
import { getCardSubtitle, type CardDetailField } from "@/features/cards/utils/card-format";

const COPY_FIELDS: CardDetailField[] = ["number", "cvv", "expiry"];

export type CardListItemProps = {
  card: PaymentCard;
  copiedField: CardDetailField | null;
  onCopy: (card: PaymentCard, field: CardDetailField) => void;
  onPress: () => void;
  className?: string;
};

export function CardListItem({ card, copiedField, onCopy, onPress, className }: CardListItemProps) {
  const { nameOnCard, expiry } = useCardFaceDetails(card);
  const billDate =
    card.dueDay !== null
      ? formatDayMonth(getNextUnpaidDueDate(card.dueDay, card.paidDueDate))
      : undefined;

  return (
    <View className={className}>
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
      >
        <View className="flex-row border-t border-border">
          {COPY_FIELDS.map((field, index) => (
            <CopyButton
              key={field}
              label={CARD_COPY_MESSAGES[field]}
              accessibilityLabel={CARD_COPY_MESSAGES.copyAction(
                CARD_COPY_MESSAGES[field],
                card.lastFour,
              )}
              isCopied={copiedField === field}
              hasDivider={index > 0}
              onPress={() => onCopy(card, field)}
            />
          ))}
        </View>
      </CardFace>
      {copiedField ? (
        <Text
          accessibilityLiveRegion="polite"
          className="mt-space-xs text-center type-caption text-success"
        >
          {CARD_COPY_MESSAGES.copied(CARD_COPY_MESSAGES[copiedField])}
        </Text>
      ) : null}
    </View>
  );
}
