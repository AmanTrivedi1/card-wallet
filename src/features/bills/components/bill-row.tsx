import { cn } from "@/utils/cn";
import { ICON_SIZE } from "@/theme/icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { formatDayMonth } from "@/utils/date";
import { CreditCard } from "lucide-react-native";
import { type UpcomingBill } from "@/features/bills/bill-schedule";
import { CARD_BILLS_MESSAGES } from "@/features/bills/bills.messages";
import { NetworkMark } from "@/features/cards/components/network-mark";

export type BillRowProps = {
  bill: UpcomingBill;
  isNext: boolean;
  onPress: () => void;
};

export function BillRow({ bill, isNext, onPress }: BillRowProps) {
  const { card, dueDate, daysUntil } = bill;
  const { colors } = useTheme();
  const cardTitle = [card.issuerName, card.cardName].filter(Boolean).join(" ");
  const dayMonth = formatDayMonth(dueDate);

  return (
    <Card
      accessibilityLabel={CARD_BILLS_MESSAGES.openBill(cardTitle, dayMonth)}
      onPress={onPress}
      className={cn("flex-row items-center gap-space-md", isNext && "border-destructive/30")}
    >
      <View className="h-9 w-13 items-center justify-center rounded-sm border border-border">
        {card.network === "other" ? (
          <CreditCard color={colors.mutedForeground} size={ICON_SIZE.xl} />
        ) : (
          <NetworkMark network={card.network} width={48} />
        )}
      </View>
      <View className="min-w-0 flex-1">
        <Text className="type-row-title text-foreground" numberOfLines={1}>
          {cardTitle}
        </Text>
        <Text className="type-caption text-muted-foreground">
          {CARD_BILLS_MESSAGES.billLine(card.lastFour, dayMonth)}
        </Text>
      </View>
      <View
        className={cn(
          "rounded-full px-space-sm py-space-xs",
          isNext ? "bg-destructive/15" : "bg-raised",
        )}
      >
        <Text
          className={cn(
            "type-caption-strong",
            isNext ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {CARD_BILLS_MESSAGES.daysLeft(daysUntil)}
        </Text>
      </View>
    </Card>
  );
}
