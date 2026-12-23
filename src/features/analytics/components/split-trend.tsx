import { Text, View } from "react-native";
import { SpendTrendBars } from "./spend-trend-bars";
import { FieldLabel } from "@/components/ui/field-label";
import { formatMoney } from "@/features/split/shared/money";
import { formatMonth, shiftMonth } from "@/features/analytics/utils/months";
import type { SplitSpendingState } from "@/features/analytics/hooks/use-split-spending";
import { SPLIT_SPENDING_MESSAGES as messages } from "@/features/analytics/analytics.messages";

export type SplitTrendProps = { spending: SplitSpendingState };

export function SplitTrend({ spending }: SplitTrendProps) {
  const { currency, month, changeFromLastMonth, totals, trend } = spending;
  return (
    <View className="mt-space-md rounded-2xl border border-border bg-card p-space-lg">
      <FieldLabel label={messages.yourShare} hint={month ? formatMonth(month) : messages.allTime} />
      <Text className="mt-space-xs font-display text-display-md tracking-display text-foreground">
        {formatMoney(totals.share, currency)}
      </Text>
      {month && (
        <Text className="mt-space-2xs font-body text-sm text-muted-foreground">
          {messages.compare(
            changeFromLastMonth,
            formatMoney(Math.abs(changeFromLastMonth), currency),
            formatMonth(shiftMonth(month, -1)),
          )}
        </Text>
      )}
      <SpendTrendBars
        points={trend}
        selected={month}
        formatAmount={(amount) => formatMoney(amount, currency)}
        onSelect={spending.selectMonth}
      />
    </View>
  );
}
