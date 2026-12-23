import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { ICON_SIZE, ICON_STROKE } from "@/theme/icons";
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
    <Card
      accessibilityLabel={`${name}, •• ${card.lastFour}, ${amount}`}
      onPress={onPress}
      className={cn("flex-row items-center gap-space-md", className)}
    >
      <View className="h-11 w-15 items-center justify-center rounded-lg border border-border bg-background">
        {card.network !== "other" ? (
          <NetworkMark network={card.network} width={32} />
        ) : (
          <CreditCard color={colors.accent} size={ICON_SIZE.lg} strokeWidth={ICON_STROKE.line} />
        )}
      </View>
      <View className="flex-1">
        <Text numberOfLines={1} className="type-item text-foreground">
          {name}
        </Text>
        <Text className="mt-space-3xs type-caption text-muted-foreground">•• {card.lastFour}</Text>
      </View>
      <Text className="type-item text-foreground">{amount}</Text>
      <ChevronRight color={colors.mutedForeground} size={ICON_SIZE.md} />
    </Card>
  );
}
