import { Text, View } from "react-native";
import { FieldLabel } from "@/components/ui/field-label";
import { SPLIT_SPENDING_MESSAGES as messages } from "@/features/analytics/analytics.messages";
import type { SplitSpendingState } from "@/features/analytics/hooks/use-split-spending";
import { formatMonth, shiftMonth } from "@/features/analytics/utils/months";
import { formatMoney } from "@/features/split/shared/money";
import { SpendTrendBars } from "./spend-trend-bars";

export type SplitTrendProps = { spending: SplitSpendingState };

export function SplitTrend({ spending }: SplitTrendProps) {
  const { currency, month, previousShare, totals, trend } = spending;
  const change = previousShare === null ? 0 : totals.share - previousShare;
  return (
    <View className="mt-4 rounded-2xl border border-border bg-card p-5">
      <FieldLabel label={messages.yourShare} hint={month ? formatMonth(month) : messages.allTime} />
      <Text className="mt-2 font-display text-display-md tracking-display text-foreground">
        {formatMoney(totals.share, currency)}
      </Text>
      {month && (
        <Text className="mt-1 font-body text-sm text-muted-foreground">
          {messages.compare(
            change,
            formatMoney(Math.abs(change), currency),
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
