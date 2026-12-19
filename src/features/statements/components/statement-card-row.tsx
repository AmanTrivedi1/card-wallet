import { Check, ChevronRight, CreditCard } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import type { PaymentCard } from "@/features/cards/cards.types";
import { NetworkMark } from "@/features/cards/components/network-mark";
import { STATEMENT_REVIEW_MESSAGES } from "@/features/statements/statements.messages";
import { useTheme } from "@/theme/use-theme";
import { cn } from "@/utils/cn";

export type StatementCardRowProps = {
  card: PaymentCard | null;
  statementLastFour: string;
  onPress?: () => void;
  /** Set inside a list of choices: shows a check on the chosen card instead of an arrow. */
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
    ? [card.issuerName, card.cardName].filter(Boolean).join(" ")
    : onPress
      ? STATEMENT_REVIEW_MESSAGES.chooseCard
      : STATEMENT_REVIEW_MESSAGES.cardEnding(statementLastFour);
  const subtitle = card
    ? `•• ${card.lastFour}`
    : onPress
      ? STATEMENT_REVIEW_MESSAGES.chooseCardHint(statementLastFour)
      : null;
  const rowClassName = cn(
    "flex-row items-center gap-4 rounded-xl border border-border bg-card p-4",
    className,
  );

  const content = (
    <>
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
        {subtitle ? (
          <Text className="mt-0.5 font-body text-caption text-muted-foreground">{subtitle}</Text>
        ) : null}
      </View>
      {isSelected ? (
        <Check color={colors.accent} size={20} strokeWidth={2.4} />
      ) : onPress && isSelected === undefined ? (
        <ChevronRight color={colors.mutedForeground} size={20} strokeWidth={2} />
      ) : null}
    </>
  );

  if (!onPress) {
    return (
      <View
        accessible
        accessibilityLabel={[title, subtitle].filter(Boolean).join(", ")}
        className={rowClassName}
      >
        {content}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[title, subtitle].filter(Boolean).join(", ")}
      accessibilityHint={
        isSelected === undefined ? STATEMENT_REVIEW_MESSAGES.changeCard : undefined
      }
      accessibilityState={{ disabled, selected: isSelected }}
      disabled={disabled}
      onPress={onPress}
      className={cn(rowClassName, disabled ? "opacity-60" : "active:opacity-70")}
    >
      {content}
    </Pressable>
  );
}
