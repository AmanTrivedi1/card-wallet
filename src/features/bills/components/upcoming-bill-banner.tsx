import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { formatShortMonth } from "@/utils/date";
import { type UpcomingBill } from "@/features/bills/bill-schedule";
import { CARD_HOME_MESSAGES } from "@/features/cards/cards.messages";

type UpcomingBillBannerProps = {
  bill: UpcomingBill;
  className?: string;
};

export function UpcomingBillBanner({ bill, className }: UpcomingBillBannerProps) {
  const { card, dueDate } = bill;
  const cardTitle = [card.issuerName, card.cardName].filter(Boolean).join(" ");

  return (
    <View
      className={cn(
        "flex-row items-center gap-space-md rounded-xl border border-border bg-card p-card",
        className,
      )}
    >
      <View className="size-14 items-center justify-center rounded-md bg-raised">
        <Text className="font-body-semibold text-base text-foreground">{dueDate.getDate()}</Text>
        <Text className="font-body text-2xs text-muted-foreground uppercase">
          {formatShortMonth(dueDate)}
        </Text>
      </View>
      <View className="min-w-0 flex-1 gap-space-3xs">
        <Text className="font-body-semibold text-md text-foreground" numberOfLines={1}>
          {CARD_HOME_MESSAGES.billTitle(cardTitle)}
        </Text>
        <Text className="font-body text-caption text-muted-foreground">
          {card.reminderEnabled
            ? CARD_HOME_MESSAGES.reminderSet(card.reminderDaysBefore)
            : CARD_HOME_MESSAGES.noReminder}
        </Text>
      </View>
    </View>
  );
}
