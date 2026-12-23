import { Text } from "react-native";
import { Card } from "@/components/ui/card";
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
    <Card variant="summary" className="mt-space-md">
      <FieldLabel label={messages.yourShare} hint={month ? formatMonth(month) : messages.allTime} />
      <Text className="mt-space-xs type-amount text-foreground">
        {formatMoney(totals.share, currency)}
      </Text>
      {month && (
        <Text className="mt-space-2xs type-description text-muted-foreground">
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
    </Card>
  );
}
