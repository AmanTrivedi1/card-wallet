import { Text, View } from "react-native";
import { FieldLabel } from "@/components/ui/field-label";
import { ANALYTICS_MESSAGES } from "@/features/analytics/analytics.messages";
import type { MonthKey } from "@/features/analytics/analytics.types";
import type { MonthSummary } from "@/features/analytics/utils/month-summary";
import { formatMonth } from "@/features/analytics/utils/months";
import { formatPaise } from "@/features/statements/utils/money";
import { cn } from "@/utils/cn";
import { SpendTrendBars } from "./spend-trend-bars";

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
    <View className={cn("rounded-2xl border border-border bg-card p-5", className)}>
      <FieldLabel label={ANALYTICS_MESSAGES.allCards} />
      <Text className="mt-2 font-display text-display-md tracking-display text-foreground">
        {formatPaise(summary.totalPaise)}
      </Text>
      {changePercent !== null ? (
        <Text className="mt-1 font-body-medium text-sm text-muted-foreground">
          {ANALYTICS_MESSAGES.vsMonth(changePercent, formatMonth(summary.previousMonth))}
        </Text>
      ) : summary.coverage === "partial" ? (
        <Text className="mt-1 font-body text-caption text-muted-foreground">
          {ANALYTICS_MESSAGES.partialMonth}
        </Text>
      ) : null}
      <SpendTrendBars
        points={summary.trend}
        selected={summary.month}
        formatAmount={formatPaise}
        onSelect={onSelectMonth}
      />
    </View>
  );
}
