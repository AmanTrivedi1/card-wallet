import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { formatShortMonth } from "@/utils/date";
import type { NextBill } from "@/features/bills/bill-schedule";
import { getCardTitle } from "@/features/cards/utils/card-format";
import { CARD_HOME_MESSAGES } from "@/features/cards/cards.messages";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";

type UpcomingBillBannerProps = {
  bill: NextBill;
  amount: string | null;
  className?: string;
};

export function UpcomingBillBanner({ bill, amount, className }: UpcomingBillBannerProps) {
  const { card, dueDate } = bill;

  return (
    <Card className={cn("flex-row items-center gap-space-md", className)}>
      {amount ? <ScreenCaptureGuard /> : null}
      <View className="size-14 items-center justify-center rounded-md bg-raised">
        <Text className="type-item text-foreground">{dueDate.getDate()}</Text>
        <Text className="type-micro text-muted-foreground uppercase">
          {formatShortMonth(dueDate)}
        </Text>
      </View>
      <View className="min-w-0 flex-1 gap-space-3xs">
        <View className="flex-row flex-wrap justify-between gap-x-space-xs">
          <Text className="min-w-0 shrink type-row-title text-foreground" numberOfLines={1}>
            {CARD_HOME_MESSAGES.billTitle(getCardTitle(card))}
          </Text>
          {amount ? <Text className="type-row-title text-foreground">{amount}</Text> : null}
        </View>
        <Text className="type-caption text-muted-foreground">
          {card.reminderEnabled
            ? CARD_HOME_MESSAGES.reminderSet(card.reminderDaysBefore)
            : CARD_HOME_MESSAGES.noReminder}
        </Text>
      </View>
    </Card>
  );
}
