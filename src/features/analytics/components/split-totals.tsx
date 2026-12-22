import { Text, View } from "react-native";
import { FieldLabel } from "@/components/ui/field-label";
import { SPLIT_SPENDING_MESSAGES as messages } from "@/features/analytics/analytics.messages";
import type { SplitSpendingState } from "@/features/analytics/hooks/use-split-spending";
import { formatMonth } from "@/features/analytics/utils/months";
import { formatMoney } from "@/features/split/shared/money";
import { cn } from "@/utils/cn";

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
      <View className="mt-4 rounded-2xl border border-border bg-card p-5">
        <FieldLabel label={messages.total} hint={month ? formatMonth(month) : messages.allTime} />
        <Text className="mt-2 font-display text-display-md tracking-display text-foreground">
          {formatMoney(totals.total, currency)}
        </Text>
      </View>
      <View className="mt-3 rounded-xl border border-border bg-card px-4">
        {lines.map(({ label, value, tone }, index) => (
          <View
            key={label}
            accessible
            className={cn(
              "min-h-13 flex-row items-center justify-between gap-3 py-3",
              index > 0 && "border-t border-border",
            )}
          >
            <Text className="flex-1 font-body-medium text-md text-foreground">{label}</Text>
            <Text className={cn("font-body-semibold text-md text-foreground", tone)}>{value}</Text>
          </View>
        ))}
      </View>
      <Text className="mt-3 font-body text-caption text-muted-foreground">{messages.note}</Text>
    </>
  );
}
