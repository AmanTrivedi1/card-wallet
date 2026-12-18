import { ChevronRight, CreditCard } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import type { PaymentCard } from "@/features/cards/cards.types";
import { NetworkMark } from "@/features/cards/components/network-mark";
import { STATEMENT_REVIEW_MESSAGES } from "@/features/statements/statements.messages";
import { useTheme } from "@/theme/use-theme";
import { cn } from "@/utils/cn";

export type StatementCardRowProps = {
  card: PaymentCard | null;
  statementLastFour: string;
  onPress: () => void;
  disabled?: boolean;
  className?: string;
};

export function StatementCardRow({
  card,
  statementLastFour,
  onPress,
  disabled = false,
  className,
}: StatementCardRowProps) {
  const { colors } = useTheme();
  const title = card
    ? [card.issuerName, card.cardName].filter(Boolean).join(" ")
    : STATEMENT_REVIEW_MESSAGES.chooseCard;
  const subtitle = card
    ? `•• ${card.lastFour}`
    : STATEMENT_REVIEW_MESSAGES.chooseCardHint(statementLastFour);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${subtitle}. ${STATEMENT_REVIEW_MESSAGES.changeCard}`}
      disabled={disabled}
      onPress={onPress}
      className={cn(
        "flex-row items-center gap-4 rounded-xl border border-border bg-card p-4",
        disabled ? "opacity-60" : "active:opacity-70",
        className,
      )}
    >
      <View className="h-12 w-16 items-center justify-center rounded-lg border border-border bg-background">
        {card && card.network !== "other" ? (
          <NetworkMark network={card.network} width={34} />
        ) : (
          <CreditCard color={colors.accent} size={22} strokeWidth={1.8} />
        )}
      </View>
      <View className="flex-1">
        <Text numberOfLines={1} className="font-body-semibold text-base text-foreground">
          {title}
        </Text>
        <Text className="mt-0.5 font-body text-caption text-muted-foreground">{subtitle}</Text>
      </View>
      <ChevronRight color={colors.mutedForeground} size={20} strokeWidth={2} />
    </Pressable>
  );
}
