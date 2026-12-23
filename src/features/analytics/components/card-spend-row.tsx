import { cn } from "@/utils/cn";
import { useTheme } from "@/theme/use-theme";
import { Pressable, Text, View } from "react-native";
import { ChevronRight, CreditCard } from "lucide-react-native";
import type { PaymentCard } from "@/features/cards/cards.types";
import { formatPaise } from "@/features/statements/utils/money";
import { getCardTitle } from "@/features/cards/utils/card-format";
import { NetworkMark } from "@/features/cards/components/network-mark";

export type CardSpendRowProps = {
  card: PaymentCard;
  paise: number;
  onPress: () => void;
  className?: string;
};

export function CardSpendRow({ card, paise, onPress, className }: CardSpendRowProps) {
  const { colors } = useTheme();
  const name = getCardTitle(card);
  const amount = formatPaise(paise);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}, •• ${card.lastFour}, ${amount}`}
      onPress={onPress}
      className={cn(
        "flex-row items-center gap-space-md rounded-xl border border-border bg-card p-card active:opacity-70",
        className,
      )}
    >
      <View className="h-11 w-15 items-center justify-center rounded-lg border border-border bg-background">
        {card.network !== "other" ? (
          <NetworkMark network={card.network} width={32} />
        ) : (
          <CreditCard color={colors.accent} size={20} strokeWidth={1.8} />
        )}
      </View>
      <View className="flex-1">
        <Text numberOfLines={1} className="font-body-semibold text-base text-foreground">
          {name}
        </Text>
        <Text className="mt-space-3xs font-body text-caption text-muted-foreground">
          •• {card.lastFour}
        </Text>
      </View>
      <Text className="font-body-semibold text-base text-foreground">{amount}</Text>
      <ChevronRight color={colors.mutedForeground} size={18} strokeWidth={2} />
    </Pressable>
  );
}
