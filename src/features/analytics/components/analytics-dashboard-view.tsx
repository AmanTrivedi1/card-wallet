import { ChevronRight, Plus, Upload } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { SelectSheet } from "@/components/ui/select-sheet";
import { ANALYTICS_MESSAGES } from "@/features/analytics/analytics.messages";
import type { AnalyticsDashboardState } from "@/features/analytics/hooks/use-analytics-dashboard";
import { formatMonth } from "@/features/analytics/utils/months";
import { StatementImportIntro } from "@/features/statements/components/statement-import-intro";
import { StatementPrivacyNote } from "@/features/statements/components/statement-privacy-note";
import { useTheme } from "@/theme/use-theme";
import { AnalyticsLoadState } from "./analytics-load-state";
import { CardSpendRow } from "./card-spend-row";
import { CategorySpendRow } from "./category-spend-row";
import { PeriodButton } from "./period-button";
import { SpendingSummaryCard } from "./spending-summary-card";

export type AnalyticsDashboardViewProps = {
  dashboard: AnalyticsDashboardState;
};

export function AnalyticsDashboardView({ dashboard }: AnalyticsDashboardViewProps) {
  const { colors } = useTheme();
  const [isMonthSheetOpen, setIsMonthSheetOpen] = useState(false);
  const { summary } = dashboard;
  const isReady = !dashboard.isLoading && !dashboard.hasFailed;

  const heading = (
    <View className="flex-row items-start justify-between gap-3">
      <View className="flex-1">
        {summary ? (
          <PeriodButton
            label={formatMonth(summary.month)}
            accessibilityHint={ANALYTICS_MESSAGES.chooseMonth}
            onPress={() => setIsMonthSheetOpen(true)}
          />
        ) : (
          <Text className="font-body text-caption text-muted-foreground">
            {ANALYTICS_MESSAGES.eyebrow}
          </Text>
        )}
        <Text className="mt-1 font-display text-display-md tracking-display text-foreground">
          {ANALYTICS_MESSAGES.titleStart}
          <Text className="font-display-italic text-accent">{ANALYTICS_MESSAGES.titleAccent}</Text>
        </Text>
      </View>
      {summary ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={ANALYTICS_MESSAGES.importStatement}
          onPress={dashboard.openImport}
          className="size-12 items-center justify-center rounded-full border border-border bg-card active:opacity-70"
        >
          <Plus color={colors.foreground} size={22} strokeWidth={1.8} />
        </Pressable>
      ) : null}
    </View>
  );

  if (!isReady) {
    return (
      <Screen contentClassName="pt-6 pb-32">
        {heading}
        <AnalyticsLoadState isLoading={dashboard.isLoading} onRetry={dashboard.retry} />
      </Screen>
    );
  }

  if (!dashboard.hasStatements || !summary) {
    return (
      <Screen contentClassName="pt-6 pb-32">
        {heading}
        <StatementImportIntro
          className="mt-12"
          title={ANALYTICS_MESSAGES.emptyTitle}
          body={ANALYTICS_MESSAGES.emptyBody}
        />
        <View className="flex-1 justify-end gap-5 pt-10">
          <Button
            icon={Upload}
            title={ANALYTICS_MESSAGES.choosePdf}
            onPress={dashboard.openImport}
          />
          <StatementPrivacyNote />
        </View>
      </Screen>
    );
  }

  const maxCategory = dashboard.topCategories[0]?.paise ?? 0;

  return (
    <Screen contentClassName="pt-6 pb-32">
      {heading}
      {dashboard.unreadableCount > 0 ? (
        <Notice
          className="mt-4"
          message={ANALYTICS_MESSAGES.unreadable(dashboard.unreadableCount)}
        />
      ) : null}

      <SpendingSummaryCard
        className="mt-6"
        summary={summary}
        onSelectMonth={dashboard.selectMonth}
      />

      <FieldLabel className="mt-8 mb-3" label={ANALYTICS_MESSAGES.byCard} />
      {dashboard.cardSpends.length > 0 ? (
        <View className="gap-3">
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
          <View className="mt-8 mb-3 flex-row items-center justify-between">
            <FieldLabel label={ANALYTICS_MESSAGES.topCategories} />
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={dashboard.openBreakdown}
              className="flex-row items-center gap-1 active:opacity-70"
            >
              <Text className="font-body-medium text-sm text-accent">
                {ANALYTICS_MESSAGES.viewAll}
              </Text>
              <ChevronRight color={colors.accent} size={16} strokeWidth={2} />
            </Pressable>
          </View>
          <View className="gap-5 rounded-xl border border-border bg-card p-4">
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

      <SelectSheet
        isOpen={isMonthSheetOpen}
        title={ANALYTICS_MESSAGES.chooseMonth}
        options={dashboard.months.map((month) => ({ id: month, label: formatMonth(month) }))}
        selectedId={summary.month}
        onSelect={dashboard.selectMonth}
        onClose={() => setIsMonthSheetOpen(false)}
      />
    </Screen>
  );
}
