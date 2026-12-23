import { cn } from "@/utils/cn";
import { router } from "expo-router";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/features/split/shared/money";
import { entryTitle } from "@/features/split/expenses/utils/payments";
import type { GroupEvent } from "@/features/split/groups/groups.schemas";
import { describeEvent } from "@/features/split/groups/utils/describe-event";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { SETTLEMENT_MESSAGES } from "@/features/split/settlements/settlements.messages";

export type ActivityRowProps = {
  event: GroupEvent;
  userId?: string;
  showGroup?: boolean;
  className?: string;
};

export function ActivityRow({ event, userId, showGroup, className }: ActivityRowProps) {
  const { expense_id: expenseId, settlement_id: paymentId } = event;
  return (
    <View className={cn("gap-space-2xs rounded-xl border border-border bg-card p-card", className)}>
      {showGroup && (
        <Text className="font-body-semibold text-md text-foreground">
          {event.split_ledgers.name}
        </Text>
      )}
      <Text className="font-body text-sm text-foreground">{describeEvent(event, userId)}</Text>
      <Text className="font-body text-xs text-muted-foreground">
        {new Date(event.created_at).toLocaleString()}
      </Text>
      {paymentId && (
        <Button
          variant="link"
          title={SETTLEMENT_MESSAGES.view}
          onPress={() =>
            router.navigate({
              pathname: "/split/settlements/[paymentId]",
              params: { paymentId },
            })
          }
        />
      )}
      {expenseId && (
        <Button
          title={
            event.split_expenses
              ? entryTitle(event.split_expenses.type, event.split_expenses.title) +
                " · " +
                formatMoney(event.split_expenses.total_minor, event.split_expenses.currency)
              : EXPENSE_MESSAGES.view
          }
          variant="link"
          onPress={() =>
            router.navigate({
              pathname: "/split/expenses/[expenseId]",
              params: { expenseId },
            })
          }
        />
      )}
    </View>
  );
}
