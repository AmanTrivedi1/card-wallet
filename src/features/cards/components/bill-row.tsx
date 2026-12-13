import { Pressable, Text, View } from "react-native";
import { CARD_BILLS_MESSAGES } from "@/features/cards/cards.messages";
import { formatDayMonth, type UpcomingBill } from "@/features/cards/cards.utils";
import { CARD_COLOR_CLASSES } from "@/features/cards/components/card-face";
import { cn } from "@/lib/utils";

export type BillRowProps = {
  bill: UpcomingBill;
  /** Bills due on the soonest date are highlighted. */
  isNext: boolean;
  onPress: () => void;
};

/** One upcoming bill: card swatch, card name, last four and date, days left. */
export function BillRow({ bill, isNext, onPress }: BillRowProps) {
  const { card, dueDate, daysUntil } = bill;
  const cardTitle = [card.issuerName, card.cardName].filter(Boolean).join(" ");
  const dayMonth = formatDayMonth(dueDate);

  return (
    <Pressable
      accessibilityLabel={CARD_BILLS_MESSAGES.openBill(cardTitle, dayMonth)}
      accessibilityRole="button"
      onPress={onPress}
      className={cn(
        "flex-row items-center gap-3.5 rounded-xl border bg-card px-4 py-3.5 active:opacity-80",
        isNext ? "border-destructive/30" : "border-border",
      )}
    >
      <View className={cn("h-9 w-13 rounded-md border", CARD_COLOR_CLASSES[card.color])} />
      <View className="min-w-0 flex-1">
        <Text className="font-body-semibold text-md text-foreground" numberOfLines={1}>
          {cardTitle}
        </Text>
        <Text className="font-body text-caption text-muted-foreground">
          {CARD_BILLS_MESSAGES.billLine(card.lastFour, dayMonth)}
        </Text>
      </View>
      <View
        className={cn("rounded-full px-2.5 py-1.5", isNext ? "bg-destructive/15" : "bg-raised")}
      >
        <Text
          className={cn(
            "font-body-semibold text-caption",
            isNext ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {CARD_BILLS_MESSAGES.daysLeft(daysUntil)}
        </Text>
      </View>
    </Pressable>
  );
}
