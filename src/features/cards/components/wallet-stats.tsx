import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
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
      <Card className="flex-1 gap-space-xs">
        <FieldLabel label={CARD_HOME_MESSAGES.cardsSaved} />
        <Text className="type-amount-sm text-foreground">{cardsCount}</Text>
      </Card>
      <Card
        className={cn(
          "flex-1 gap-space-xs",
          nextBillLabel && "border-destructive/25 bg-destructive/10",
        )}
      >
        <FieldLabel
          label={CARD_HOME_MESSAGES.nextBill}
          className={nextBillLabel ? "text-destructive" : undefined}
        />
        <Text
          className={cn(
            "type-amount-sm",
            nextBillLabel ? "text-foreground" : "text-muted-foreground",
          )}
          numberOfLines={1}
        >
          {nextBillLabel ?? CARD_HOME_MESSAGES.noBills}
        </Text>
      </Card>
    </View>
  );
}
