import { Text, View } from "react-native";
import { CARD_HOME_MESSAGES } from "@/features/cards/cards.messages";
import { formatShortMonth, type UpcomingBill } from "@/features/cards/cards.utils";
import { cn } from "@/lib/utils";

type UpcomingBillBannerProps = {
  bill: UpcomingBill;
  className?: string;
};

/** "17 DEC · Aurum Platinum bill · Reminder set" row under the card stack (design 07). */
export function UpcomingBillBanner({ bill, className }: UpcomingBillBannerProps) {
  const { card, dueDate } = bill;
  const cardTitle = [card.issuerName, card.cardName].filter(Boolean).join(" ");

  return (
    <View
      className={cn(
        "flex-row items-center gap-4 rounded-xl border border-border bg-card p-4",
        className,
      )}
    >
      <View className="size-14 items-center justify-center rounded-md bg-raised">
        <Text className="font-body-semibold text-base text-foreground">{dueDate.getDate()}</Text>
        <Text className="font-body text-2xs text-muted-foreground uppercase">
          {formatShortMonth(dueDate)}
        </Text>
      </View>
      <View className="min-w-0 flex-1 gap-0.5">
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
