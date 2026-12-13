import { Check, Copy } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import {
  CARD_COPY_MESSAGES,
  CARD_HOME_MESSAGES,
  getCardSubtitle,
} from "@/features/cards/cards.messages";
import type { PaymentCard } from "@/features/cards/cards.types";
import {
  formatDayMonth,
  formatExpiry,
  getNextDueDate,
  maskCardNumberLong,
  type CardDetailField,
} from "@/features/cards/cards.utils";
import { CardFace } from "@/features/cards/components/card-face";
import { useCardSecrets } from "@/features/cards/hooks/use-card-secrets";
import { COLORS } from "@/lib/theme";
import { cn } from "@/lib/utils";

const COPY_FIELDS: CardDetailField[] = ["number", "cvv", "expiry"];

export type CardListItemProps = {
  card: PaymentCard;
  /** The field of this card that was just copied, if any. */
  copiedField: CardDetailField | null;
  onCopy: (card: PaymentCard, field: CardDetailField) => void;
  className?: string;
};

/** One full card on Home with quick-copy buttons for its number, CVV and expiry. */
export function CardListItem({ card, copiedField, onCopy, className }: CardListItemProps) {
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
      <Icon color={isCopied ? COLORS.success : COLORS.mutedForeground} size={15} strokeWidth={2} />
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

/**
 * The name and expiry printed on the card face, decrypted in memory for display.
 * The number and CVV are discarded straight away.
 */
function useCardFaceDetails(card: PaymentCard) {
  const { revealSecrets } = useCardSecrets();
  try {
    const secrets = revealSecrets(card);
    return {
      nameOnCard: secrets.nameOnCard,
      expiry: formatExpiry(secrets.expiryMonth, secrets.expiryYear),
    };
  } catch {
    // Can't decrypt (e.g. the vault just locked): show the card without these details.
    return { nameOnCard: undefined, expiry: undefined };
  }
}
