import { Pressable, Text, View } from "react-native";
import { CARD_HOME_MESSAGES } from "@/features/cards/cards.messages";
import type { CardColor, PaymentCard } from "@/features/cards/cards.types";
import {
  formatDayMonth,
  formatExpiry,
  getNextDueDate,
  maskCardNumberLong,
} from "@/features/cards/cards.utils";
import { useCardSecrets } from "@/features/cards/hooks/use-card-secrets";
import { cn } from "@/lib/utils";

/** Card art background per saved color (card-* tokens in global.css). */
const CARD_COLOR_CLASSES: Record<CardColor, string> = {
  graphite: "bg-card-graphite",
  gold: "bg-card-gold",
  jade: "bg-card-jade",
};

type CardStackProps = {
  cards: PaymentCard[];
  frontCardId: string;
  onSelectCard: (cardId: string) => void;
  className?: string;
};

/** The overlapping card stack on Home (design 07). Tapping a card brings it forward. */
export function CardStack({ cards, frontCardId, onSelectCard, className }: CardStackProps) {
  const frontCard = cards.find((card) => card.id === frontCardId) ?? cards[cards.length - 1];

  if (!frontCard) {
    return null;
  }

  return (
    <View className={className}>
      {cards
        .filter((card) => card.id !== frontCard.id)
        .map((card) => (
          <CollapsedCard key={card.id} card={card} onPress={() => onSelectCard(card.id)} />
        ))}
      <FrontCard card={frontCard} />
    </View>
  );
}

function cardTitleParts(card: PaymentCard) {
  return { title: card.issuerName, subtitle: card.cardName };
}

function CollapsedCard({ card, onPress }: { card: PaymentCard; onPress: () => void }) {
  const { title, subtitle } = cardTitleParts(card);

  return (
    <Pressable
      accessibilityLabel={`${title} card ending ${card.lastFour}`}
      accessibilityRole="button"
      onPress={onPress}
      className={cn(
        "-mb-10 h-24 flex-row justify-between gap-3 rounded-xl border border-border-strong px-5 pt-4 active:opacity-90",
        CARD_COLOR_CLASSES[card.color],
      )}
    >
      <View className="min-w-0 flex-1">
        <Text className="font-body-semibold text-base text-foreground" numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text className="font-body text-sm text-muted-foreground" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <Text className="font-body-medium text-base tracking-card text-muted-foreground">
        •• {card.lastFour}
      </Text>
    </Pressable>
  );
}

function FrontCard({ card }: { card: PaymentCard }) {
  const { revealSecrets } = useCardSecrets();
  const { title, subtitle } = cardTitleParts(card);

  // Only the name and expiry are shown; the decrypted number and CVV are discarded.
  let nameOnCard = "";
  let expiry = "";
  try {
    const secrets = revealSecrets(card);
    nameOnCard = secrets.nameOnCard;
    expiry = formatExpiry(secrets.expiryMonth, secrets.expiryYear);
  } catch {
    // Can't decrypt (e.g. the vault just locked): show the card without these details.
  }

  const billDate = card.dueDay !== null ? formatDayMonth(getNextDueDate(card.dueDay)) : null;

  return (
    <View
      className={cn(
        "h-52 justify-between rounded-xl border border-border-strong p-5 shadow-card",
        CARD_COLOR_CLASSES[card.color],
      )}
    >
      <View className="flex-row items-start justify-between gap-3">
        <View className="min-w-0 flex-1">
          <Text className="font-body-semibold text-base text-foreground" numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text className="font-body text-sm text-muted-foreground" numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        <View className="h-7 w-10 rounded-sm bg-accent" />
      </View>

      <Text className="font-body-medium text-base tracking-card-number text-foreground">
        {maskCardNumberLong(card.lastFour)}
      </Text>

      <View className="flex-row items-end justify-between">
        <View className="min-w-0 flex-1">
          {nameOnCard ? (
            <Text className="font-body text-caption text-muted-foreground" numberOfLines={1}>
              {nameOnCard}
            </Text>
          ) : null}
          {expiry ? (
            <Text className="font-body-medium text-caption text-foreground">exp {expiry}</Text>
          ) : null}
        </View>
        {billDate ? (
          <View className="rounded-full bg-destructive/15 px-3 py-1.5">
            <Text className="font-body-semibold text-caption text-destructive">
              {CARD_HOME_MESSAGES.billPill(billDate)}
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}
