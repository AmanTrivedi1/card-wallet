import { Text, View } from "react-native";
import { FieldLabel } from "@/components/ui/field-label";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import type { EntryType } from "@/features/split/expenses/expenses.schemas";
import { formatAmount, netEffect } from "@/features/split/expenses/utils/payments";

export type ExpenseSummaryProps = {
  title: string;
  total: number;
  date: string;
  paid: number;
  owed: number;
  type?: EntryType;
  label?: string;
};
export function ExpenseSummary({
  title,
  total,
  date,
  paid,
  owed,
  type = "purchase",
  label = type === "refund" ? messages.refunded : messages.total,
}: ExpenseSummaryProps) {
  const net = netEffect(type, paid, owed);
  return (
    <View className="gap-2 rounded-xl border border-border bg-card p-4">
      <FieldLabel label={label} />
      <Text
        adjustsFontSizeToFit
        numberOfLines={1}
        className="font-display text-display-md text-foreground"
      >
        {formatAmount(total)}
      </Text>
      <Text className="font-body-semibold text-md text-foreground">{title}</Text>
      <Text className="font-body text-sm text-muted-foreground">{date} · INR</Text>
      <View className="flex-row justify-between border-t border-border pt-3">
        <Text className="font-body text-sm text-muted-foreground">
          {type === "refund" ? messages.yourRefund : messages.yourShare}
        </Text>
        <Text className="font-body-semibold text-sm text-foreground">{formatAmount(owed)}</Text>
      </View>
      {net !== 0 && (
        <View className="flex-row justify-between">
          <Text className="font-body text-sm text-muted-foreground">
            {net > 0 ? messages.receive : messages.owe}
          </Text>
          <Text className="font-body-semibold text-sm text-foreground">
            {formatAmount(Math.abs(net))}
          </Text>
        </View>
      )}
    </View>
  );
}
