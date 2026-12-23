import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { ICON_SIZE, ICON_STROKE } from "@/theme/icons";
import type { PaymentCard } from "@/features/cards/cards.types";
import { getCardTitle } from "@/features/cards/utils/card-format";
import { Check, ChevronRight, CreditCard } from "lucide-react-native";
import { NetworkMark } from "@/features/cards/components/network-mark";
import { STATEMENT_REVIEW_MESSAGES } from "@/features/statements/statements.messages";

export type StatementCardRowProps = {
  card: PaymentCard | null;
  statementLastFour: string;
  onPress?: () => void;
  isSelected?: boolean;
  disabled?: boolean;
  className?: string;
};

export function StatementCardRow({
  card,
  statementLastFour,
  onPress,
  isSelected,
  disabled = false,
  className,
}: StatementCardRowProps) {
  const { colors } = useTheme();
  const title = card
    ? getCardTitle(card)
    : onPress
      ? STATEMENT_REVIEW_MESSAGES.chooseCard
      : STATEMENT_REVIEW_MESSAGES.cardEnding(statementLastFour);
  const subtitle = card
    ? `•• ${card.lastFour}`
    : onPress
      ? STATEMENT_REVIEW_MESSAGES.chooseCardHint(statementLastFour)
      : null;
  return (
    <Card
      accessible
      accessibilityLabel={[title, subtitle].filter(Boolean).join(", ")}
      accessibilityHint={
        onPress && isSelected === undefined ? STATEMENT_REVIEW_MESSAGES.changeCard : undefined
      }
      accessibilityState={onPress ? { disabled, selected: isSelected } : undefined}
      disabled={disabled}
      onPress={onPress}
      className={cn("flex-row items-center gap-space-md", className)}
    >
      <View className="h-12 w-16 items-center justify-center rounded-lg border border-border bg-background">
        {card && card.network !== "other" ? (
          <NetworkMark network={card.network} width={34} />
        ) : (
          <CreditCard color={colors.accent} size={ICON_SIZE.xl} strokeWidth={ICON_STROKE.line} />
        )}
      </View>
      <View className="flex-1">
        <Text numberOfLines={1} className="type-item text-foreground">
          {title}
        </Text>
        {subtitle ? (
          <Text className="mt-space-3xs type-caption text-muted-foreground">{subtitle}</Text>
        ) : null}
      </View>
      {isSelected ? (
        <Check color={colors.accent} size={ICON_SIZE.lg} strokeWidth={ICON_STROKE.tick} />
      ) : onPress && isSelected === undefined ? (
        <ChevronRight color={colors.mutedForeground} size={ICON_SIZE.lg} />
      ) : null}
    </Card>
  );
}
