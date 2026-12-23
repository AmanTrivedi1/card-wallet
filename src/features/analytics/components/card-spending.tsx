import { useTheme } from "@/theme/use-theme";
import { CardSpendRow } from "./card-spend-row";
import { ChevronRight } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { CategorySpendRow } from "./category-spend-row";
import { FieldLabel } from "@/components/ui/field-label";
import { SpendingSummaryCard } from "./spending-summary-card";
import { ANALYTICS_MESSAGES } from "@/features/analytics/analytics.messages";
import type { MonthSummary } from "@/features/analytics/utils/month-summary";
import type { AnalyticsDashboardState } from "@/features/analytics/hooks/use-analytics-dashboard";

export type CardSpendingProps = {
  dashboard: AnalyticsDashboardState;
  summary: MonthSummary;
};

export function CardSpending({ dashboard, summary }: CardSpendingProps) {
  const { colors } = useTheme();
  const maxCategory = dashboard.topCategories[0]?.paise ?? 0;
  return (
    <>
      <SpendingSummaryCard
        className="mt-space-xl"
        summary={summary}
        onSelectMonth={dashboard.selectMonth}
      />

      <FieldLabel className="mt-space-3xl mb-space-sm" label={ANALYTICS_MESSAGES.byCard} />
      {dashboard.cardSpends.length > 0 ? (
        <View className="gap-space-sm">
          {dashboard.cardSpends.map((spend) => (
            <CardSpendRow
              key={spend.cardId}
              card={spend.card}
              paise={spend.paise}
              onPress={() => dashboard.openCard(spend.cardId)}
            />
          ))}
        </View>
      ) : (
        <Text className="font-body text-caption text-muted-foreground">
          {ANALYTICS_MESSAGES.noSpending}
        </Text>
      )}

      {dashboard.topCategories.length > 0 ? (
        <>
          <View className="mt-space-3xl mb-space-sm flex-row items-center justify-between">
            <FieldLabel label={ANALYTICS_MESSAGES.topCategories} />
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={dashboard.openBreakdown}
              className="flex-row items-center gap-space-2xs active:opacity-70"
            >
              <Text className="font-body-medium text-sm text-accent">
                {ANALYTICS_MESSAGES.viewAll}
              </Text>
              <ChevronRight color={colors.accent} size={16} strokeWidth={2} />
            </Pressable>
          </View>
          <View className="gap-space-lg rounded-xl border border-border bg-card p-card">
            {dashboard.topCategories.map((spend) => (
              <CategorySpendRow
                key={spend.category}
                category={spend.category}
                paise={spend.paise}
                maxPaise={maxCategory}
              />
            ))}
          </View>
        </>
      ) : null}
    </>
  );
}
