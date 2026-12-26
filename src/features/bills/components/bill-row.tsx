import { cn } from "@/utils/cn";
import { ICON_SIZE } from "@/theme/icons";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { formatDayMonth } from "@/utils/date";
import { Pressable, Text, View } from "react-native";
import { Check, CreditCard } from "lucide-react-native";
import { IconButton } from "@/components/ui/icon-button";
import type { Bill } from "@/features/bills/bill-schedule";
import { getCardTitle } from "@/features/cards/utils/card-format";
import { CARD_BILLS_MESSAGES } from "@/features/bills/bills.messages";
import { NetworkMark } from "@/features/cards/components/network-mark";

export type BillRowProps = {
  bill: Bill;
  isNext: boolean;
  isUndoing: boolean;
  onPress: () => void;
  onTogglePaid: () => void;
};

export function BillRow({ bill, isNext, isUndoing, onPress, onTogglePaid }: BillRowProps) {
  const { card, dueDate, daysUntil, isPaid, nextUnpaidDate, amount } = bill;
  const { colors } = useTheme();
  const cardTitle = getCardTitle(card);
  const dayMonth = formatDayMonth(dueDate);
  const titleClassName = cn("type-row-title", isPaid ? "text-muted-foreground" : "text-foreground");

  return (
    <Card className={cn("flex-row items-center gap-space-sm", isNext && "border-destructive/30")}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={CARD_BILLS_MESSAGES.openBill(cardTitle, dayMonth, amount, isPaid)}
        onPress={onPress}
        className="min-w-0 flex-1 flex-row items-center gap-space-sm active:opacity-70"
      >
        <View className="h-9 w-13 items-center justify-center rounded-sm border border-border">
          {card.network === "other" ? (
            <CreditCard color={colors.mutedForeground} size={ICON_SIZE.xl} />
          ) : (
            <NetworkMark network={card.network} width={48} />
          )}
        </View>
        <View className="min-w-0 flex-1">
          <View className="flex-row flex-wrap justify-between gap-x-space-xs">
            <Text className={cn("min-w-0 shrink", titleClassName)} numberOfLines={1}>
              {cardTitle}
            </Text>
            {amount ? <Text className={titleClassName}>{amount}</Text> : null}
          </View>
          <View className="flex-row flex-wrap justify-between gap-x-space-xs">
            <Text className="type-caption text-muted-foreground">
              {CARD_BILLS_MESSAGES.billLine(card.lastFour, isPaid ? null : dayMonth)}
            </Text>
            <Text
              className={cn(
                "type-caption-strong",
                isPaid ? "text-success" : isNext ? "text-destructive" : "text-muted-foreground",
              )}
            >
              {isPaid
                ? CARD_BILLS_MESSAGES.nextBill(formatDayMonth(nextUnpaidDate))
                : CARD_BILLS_MESSAGES.daysLeft(daysUntil)}
            </Text>
          </View>
        </View>
      </Pressable>
      <IconButton
        icon={Check}
        variant={isPaid ? "success" : "outline"}
        color={isPaid ? undefined : colors.mutedForeground}
        label={CARD_BILLS_MESSAGES.togglePaid(cardTitle, isPaid)}
        disabled={isUndoing}
        onPress={onTogglePaid}
      />
    </Card>
  );
}
