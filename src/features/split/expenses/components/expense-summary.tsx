import { Text, View } from "react-native";
import { FieldLabel } from "@/components/ui/field-label";
import { formatMoney } from "@/features/split/shared/money";
import type { Currency } from "@/features/split/shared/currencies";
import { netEffect } from "@/features/split/expenses/utils/payments";
import type { EntryType } from "@/features/split/expenses/expenses.schemas";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export type ExpenseSummaryProps = {
  title: string;
  total: number;
  currency: Currency;
  date: string;
  paid: number;
  owed: number;
  type?: EntryType;
  label?: string;
};
export function ExpenseSummary({
  title,
  total,
  currency,
  date,
  paid,
  owed,
  type = "purchase",
  label = type === "refund" ? messages.refunded : messages.total,
}: ExpenseSummaryProps) {
  const net = netEffect(type, paid, owed);
  return (
    <View className="gap-space-xs rounded-xl border border-border bg-card p-card">
      <FieldLabel label={label} />
      <Text adjustsFontSizeToFit numberOfLines={1} className="type-amount text-foreground">
        {formatMoney(total, currency)}
      </Text>
      <Text className="type-row-title text-foreground">{title}</Text>
      <Text className="type-description text-muted-foreground">
        {date} · {currency}
      </Text>
      <View className="flex-row justify-between border-t border-border pt-space-sm">
        <Text className="type-description text-muted-foreground">
          {type === "refund" ? messages.yourRefund : messages.yourShare}
        </Text>
        <Text className="type-strong text-foreground">{formatMoney(owed, currency)}</Text>
      </View>
      {net !== 0 && (
        <View className="flex-row justify-between">
          <Text className="type-description text-muted-foreground">
            {net > 0 ? messages.receive : messages.owe}
          </Text>
          <Text className="type-strong text-foreground">
            {formatMoney(Math.abs(net), currency)}
          </Text>
        </View>
      )}
    </View>
  );
}
