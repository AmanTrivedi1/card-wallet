import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { FieldLabel } from "@/components/ui/field-label";
import { CARD_HOME_MESSAGES } from "@/features/cards/cards.messages";

type WalletStatsProps = {
  cardsCount: number;
  nextBillLabel: string | null;
  className?: string;
};

export function WalletStats({ cardsCount, nextBillLabel, className }: WalletStatsProps) {
  return (
    <View className={cn("flex-row gap-space-sm", className)}>
      <View className="flex-1 gap-space-xs rounded-xl border border-border bg-card p-card">
        <FieldLabel label={CARD_HOME_MESSAGES.cardsSaved} />
        <Text className="font-display text-display-sm text-foreground">{cardsCount}</Text>
      </View>
      <View
        className={cn(
          "flex-1 gap-space-xs rounded-xl border p-space-md",
          nextBillLabel ? "border-destructive/25 bg-destructive/10" : "border-border bg-card",
        )}
      >
        <FieldLabel
          label={CARD_HOME_MESSAGES.nextBill}
          className={nextBillLabel ? "text-destructive" : undefined}
        />
        <Text
          className={cn(
            "font-display text-display-sm",
            nextBillLabel ? "text-foreground" : "text-muted-foreground",
          )}
          numberOfLines={1}
        >
          {nextBillLabel ?? CARD_HOME_MESSAGES.noBills}
        </Text>
      </View>
    </View>
  );
}
