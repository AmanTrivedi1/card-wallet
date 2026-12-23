import { CardFace } from "./card-face";
import { Text, View } from "react-native";
import { CopyButton } from "./copy-button";
import { formatDayMonth } from "@/utils/date";
import { getNextDueDate } from "@/features/bills/bill-schedule";
import type { PaymentCard } from "@/features/cards/cards.types";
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
  const billDate = card.dueDay !== null ? formatDayMonth(getNextDueDate(card.dueDay)) : undefined;

  return (
    <CardFace
      className={className}
      issuerName={card.issuerName}
      subtitle={getCardSubtitle(card.cardName, card.cardType)}
      numberText={maskCardNumberLong(card.lastFour)}
      nameOnCard={nameOnCard}
      expiry={expiry}
      network={card.network}
      color={card.color}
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
      {copiedField ? (
        <Text
          accessibilityLiveRegion="polite"
          className="pb-3 text-center font-body text-caption text-success"
        >
          {CARD_COPY_MESSAGES.copied(CARD_COPY_MESSAGES[copiedField])}
        </Text>
      ) : null}
    </CardFace>
  );
}
