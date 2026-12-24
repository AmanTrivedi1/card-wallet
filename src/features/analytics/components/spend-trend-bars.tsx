import { cn } from "@/utils/cn";
import { Pressable, Text, View } from "react-native";
import { ANALYTICS_MESSAGES } from "@/features/analytics/analytics.messages";
import { formatMonth, formatMonthShort } from "@/features/analytics/utils/months";
import type { MonthCoverage, MonthKey } from "@/features/analytics/analytics.types";

export type TrendPoint = { month: MonthKey; paise: number; coverage: MonthCoverage };

export type SpendTrendBarsProps = {
  points: TrendPoint[];
  selected: MonthKey | null;
  formatAmount: (amount: number) => string;
  onSelect: (month: MonthKey) => void;
};

export const CHART_HEIGHT = 112;
const MIN_BAR_HEIGHT = 4;

export function SpendTrendBars({ points, selected, formatAmount, onSelect }: SpendTrendBarsProps) {
  const max = Math.max(...points.map((point) => point.paise), 1);

  return (
    <View className="mt-space-lg flex-row items-end gap-space-xs">
      {points.map((point) => {
        const isMissing = point.coverage === "missing";
        const isSelected = point.month === selected;
        const height = isMissing
          ? 0
          : Math.max(MIN_BAR_HEIGHT, (Math.max(point.paise, 0) / max) * CHART_HEIGHT);
        const label = isMissing
          ? ANALYTICS_MESSAGES.trendMissing(formatMonth(point.month))
          : ANALYTICS_MESSAGES.trendLabel(formatMonth(point.month), formatAmount(point.paise));

        return (
          <Pressable
            key={point.month}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ selected: isSelected, disabled: isMissing }}
            disabled={isMissing}
            onPress={() => onSelect(point.month)}
            className="flex-1 items-center gap-space-xs"
          >
            <View className="w-full justify-end" style={{ height: CHART_HEIGHT }}>
              {isMissing ? (
                <View className="h-px w-full bg-border-strong" />
              ) : (
                <View
                  className={cn(
                    "w-full rounded-t-md",
                    isSelected ? "bg-accent" : "bg-track-strong",
                  )}
                  style={{ height }}
                />
              )}
            </View>
            <Text
              className={cn(
                isSelected
                  ? "type-small-strong text-foreground"
                  : "type-small text-muted-foreground",
              )}
            >
              {formatMonthShort(point.month)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
