import { router } from "expo-router";
import { ICON_SIZE } from "@/theme/icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { formatDateTime } from "@/utils/date";
import { ChevronRight } from "lucide-react-native";
import { formatMoney } from "@/features/split/shared/money";
import { EVENT_ICONS } from "@/features/split/groups/groups.constants";
import type { GroupEvent } from "@/features/split/groups/groups.schemas";
import { describeEvent } from "@/features/split/groups/utils/describe-event";

export type ActivityRowProps = {
  event: GroupEvent;
  userId?: string;
  showGroup?: boolean;
  className?: string;
};

export function ActivityRow({ event, userId, showGroup, className }: ActivityRowProps) {
  const { colors } = useTheme();
  const { expense_id: expenseId, settlement_id: paymentId, split_expenses: expense } = event;
  const Icon = EVENT_ICONS[event.event_type];
  const title = describeEvent(event, userId);
  const amount = expense && formatMoney(expense.total_minor, expense.currency);
  const group = showGroup ? event.split_ledgers.name : undefined;
  const date = formatDateTime(new Date(event.created_at));
  const open = paymentId
    ? () => router.navigate({ pathname: "/split/settlements/[paymentId]", params: { paymentId } })
    : expenseId
      ? () => router.navigate({ pathname: "/split/expenses/[expenseId]", params: { expenseId } })
      : undefined;
  const amountText = amount ? <Text className="type-strong text-accent">{amount}</Text> : null;

  return (
    <Card
      variant="list"
      accessible
      accessibilityLabel={[title, amount, group, date].filter(Boolean).join(", ")}
      className={className}
      onPress={open}
    >
      <View className="min-h-row flex-row items-center gap-space-xs py-space-xs">
        <View className="size-9 items-center justify-center rounded-full bg-secondary">
          <Icon color={colors.accent} size={ICON_SIZE.md} />
        </View>
        <View className="flex-1">
          <View className="flex-row items-center gap-space-xs">
            <Text numberOfLines={1} className="flex-1 type-row-title text-foreground">
              {title}
            </Text>
            {group ? amountText : null}
          </View>
          <View className="flex-row items-center gap-space-xs">
            {group ? (
              <Text numberOfLines={1} className="flex-1 type-description text-muted-foreground">
                {group}
              </Text>
            ) : null}
            <Text className="type-small text-muted-foreground">{date}</Text>
          </View>
        </View>
        {group ? null : amountText}
        {open ? <ChevronRight color={colors.mutedForeground} size={ICON_SIZE.md} /> : null}
      </View>
    </Card>
  );
}
