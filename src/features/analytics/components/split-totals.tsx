import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { FieldLabel } from "@/components/ui/field-label";
import { formatMoney } from "@/features/split/shared/money";
import { formatMonth } from "@/features/analytics/utils/months";
import type { SplitSpendingState } from "@/features/analytics/hooks/use-split-spending";
import { SPLIT_SPENDING_MESSAGES as messages } from "@/features/analytics/analytics.messages";

export type SplitTotalsProps = { spending: SplitSpendingState };

export function SplitTotals({ spending }: SplitTotalsProps) {
  const { balance, currency, month, totals } = spending;
  const isDebt = balance !== null && balance < 0;
  const lines = [
    { label: messages.paid, value: formatMoney(totals.paid, currency) },
    { label: messages.yourShare, value: formatMoney(totals.share, currency) },
    {
      label: isDebt ? messages.owe : messages.owed,
      value: balance === null ? messages.unavailable : formatMoney(Math.abs(balance), currency),
      tone: isDebt ? "text-destructive" : balance ? "text-success" : undefined,
    },
  ];
  return (
    <>
      <View className="mt-space-md rounded-2xl border border-border bg-card p-space-lg">
        <FieldLabel label={messages.total} hint={month ? formatMonth(month) : messages.allTime} />
        <Text className="mt-space-xs font-display text-display-md tracking-display text-foreground">
          {formatMoney(totals.total, currency)}
        </Text>
      </View>
      <View className="mt-space-sm rounded-xl border border-border bg-card px-card">
        {lines.map(({ label, value, tone }, index) => (
          <View
            key={label}
            accessible
            className={cn(
              "min-h-row-compact flex-row items-center justify-between gap-space-sm py-space-sm",
              index > 0 && "border-t border-border",
            )}
          >
            <Text className="flex-1 font-body-medium text-md text-foreground">{label}</Text>
            <Text className={cn("font-body-semibold text-md text-foreground", tone)}>{value}</Text>
          </View>
        ))}
      </View>
      <Text className="mt-space-sm font-body text-caption text-muted-foreground">
        {messages.note}
      </Text>
    </>
  );
}
