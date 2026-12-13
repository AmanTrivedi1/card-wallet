import { Text, View } from "react-native";
import { FieldLabel } from "@/components/ui/field-label";
import { CARD_HOME_MESSAGES } from "@/features/cards/cards.messages";
import { cn } from "@/lib/utils";

type WalletStatsProps = {
  cardsCount: number;
  /** e.g. "in 4 days"; null when no card has a bill day. */
  nextBillLabel: string | null;
  className?: string;
};

/** The "Cards saved" and "Next bill" tiles (design 07). */
export function WalletStats({ cardsCount, nextBillLabel, className }: WalletStatsProps) {
  return (
    <View className={cn("flex-row gap-3", className)}>
      <View className="flex-1 gap-2 rounded-xl border border-border bg-card p-4">
        <FieldLabel label={CARD_HOME_MESSAGES.cardsSaved} />
        <Text className="font-display text-display-sm text-foreground">{cardsCount}</Text>
      </View>
      <View
        className={cn(
          "flex-1 gap-2 rounded-xl border p-4",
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
