import { Text } from "react-native";
import { Card } from "@/components/ui/card";
import { SpendTrendBars } from "./spend-trend-bars";
import { FieldLabel } from "@/components/ui/field-label";
import { formatMonth } from "@/features/analytics/utils/months";
import { formatPaise } from "@/features/statements/utils/money";
import type { MonthKey } from "@/features/analytics/analytics.types";
import { ANALYTICS_MESSAGES } from "@/features/analytics/analytics.messages";
import type { MonthSummary } from "@/features/analytics/utils/month-summary";

export type SpendingSummaryCardProps = {
  summary: MonthSummary;
  onSelectMonth: (month: MonthKey) => void;
  className?: string;
};

export function SpendingSummaryCard({
  summary,
  onSelectMonth,
  className,
}: SpendingSummaryCardProps) {
  const { changePercent } = summary;

  return (
    <Card variant="summary" className={className}>
      <FieldLabel label={ANALYTICS_MESSAGES.allCards} />
      <Text className="mt-space-xs type-amount text-foreground">
        {formatPaise(summary.totalPaise)}
      </Text>
      {changePercent !== null ? (
        <Text className="mt-space-2xs type-medium text-muted-foreground">
          {ANALYTICS_MESSAGES.vsMonth(changePercent, formatMonth(summary.previousMonth))}
        </Text>
      ) : summary.coverage === "partial" ? (
        <Text className="mt-space-2xs type-caption text-muted-foreground">
          {ANALYTICS_MESSAGES.partialMonth}
        </Text>
      ) : null}
      <SpendTrendBars
        points={summary.trend}
        selected={summary.month}
        formatAmount={formatPaise}
        onSelect={onSelectMonth}
      />
    </Card>
  );
}
