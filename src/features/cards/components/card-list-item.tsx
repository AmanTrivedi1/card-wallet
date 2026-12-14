import { Check, Copy } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { getNextDueDate } from "@/features/bills/bill-schedule";
import { CARD_COPY_MESSAGES, CARD_HOME_MESSAGES } from "@/features/cards/cards.messages";
import type { PaymentCard } from "@/features/cards/cards.types";
import { useCardFaceDetails } from "@/features/cards/hooks/use-card-face-details";
import { getCardSubtitle, type CardDetailField } from "@/features/cards/utils/card-format";
import { maskCardNumberLong } from "@/features/cards/utils/card-number";
import { useTheme } from "@/theme/use-theme";
import { cn } from "@/utils/cn";
import { formatDayMonth } from "@/utils/date";
import { CardFace } from "./card-face";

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

type CopyButtonProps = {
  label: string;
  accessibilityLabel: string;
  isCopied: boolean;
  hasDivider: boolean;
  onPress: () => void;
};

function CopyButton({ label, accessibilityLabel, isCopied, hasDivider, onPress }: CopyButtonProps) {
  const { colors } = useTheme();
  const Icon = isCopied ? Check : Copy;

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      onPress={onPress}
      className={cn(
        "min-h-12 flex-1 flex-row items-center justify-center gap-2 active:bg-raised",
        hasDivider && "border-l border-border",
      )}
    >
      <Icon color={isCopied ? colors.success : colors.mutedForeground} size={15} strokeWidth={2} />
      <Text
        className={cn(
          "font-body-medium text-sm",
          isCopied ? "text-success" : "text-muted-foreground",
        )}
      >
        {label}
      </Text>
    </Pressable>
  );
}
