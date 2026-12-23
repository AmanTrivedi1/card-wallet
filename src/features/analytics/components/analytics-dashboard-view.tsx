import { useState } from "react";
import { router } from "expo-router";
import { useTheme } from "@/theme/use-theme";
import { CardSpending } from "./card-spending";
import { PeriodButton } from "./period-button";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { Plus, Upload } from "lucide-react-native";
import { SharedSpending } from "./shared-spending";
import { Pressable, Text, View } from "react-native";
import { AccentText } from "@/components/ui/accent-text";
import { SelectSheet } from "@/components/ui/select-sheet";
import { AnalyticsLoadState } from "./analytics-load-state";
import { formatMonth } from "@/features/analytics/utils/months";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { CardRefreshNotice } from "@/features/cards/components/card-refresh-notice";
import { StatementImportIntro } from "@/features/statements/components/statement-import-intro";
import { StatementPrivacyNote } from "@/features/statements/components/statement-privacy-note";
import type { AnalyticsDashboardState } from "@/features/analytics/hooks/use-analytics-dashboard";
import {
  ANALYTICS_MESSAGES,
  SPLIT_SPENDING_MESSAGES,
} from "@/features/analytics/analytics.messages";

const SEGMENTS = [
  { value: "card", label: ANALYTICS_MESSAGES.cardSpend },
  { value: "shared", label: ANALYTICS_MESSAGES.sharedSpend },
] as const;

type SpendView = (typeof SEGMENTS)[number]["value"];

export type AnalyticsDashboardViewProps = {
  dashboard: AnalyticsDashboardState;
};

export function AnalyticsDashboardView({ dashboard }: AnalyticsDashboardViewProps) {
  const { colors } = useTheme();
  const [view, setView] = useState<SpendView>("card");
  const [isMonthSheetOpen, setIsMonthSheetOpen] = useState(false);
  const { summary } = dashboard;
  const isReady = !dashboard.isLoading && !dashboard.hasFailed;

  const heading = (
    <View className="flex-row items-start justify-between gap-space-sm">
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
        <Text className="mt-space-2xs font-display text-display-md tracking-display text-foreground">
          {ANALYTICS_MESSAGES.titleStart}
          <AccentText>{ANALYTICS_MESSAGES.titleAccent}</AccentText>
        </Text>
      </View>
      {summary ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={ANALYTICS_MESSAGES.importStatement}
          onPress={dashboard.openImport}
          className="size-touch items-center justify-center rounded-full border border-border bg-card active:opacity-70"
        >
          <Plus color={colors.foreground} size={22} strokeWidth={1.8} />
        </Pressable>
      ) : null}
    </View>
  );

  const refreshNotice = dashboard.isRefetchError ? (
    <CardRefreshNotice onRetry={dashboard.retry} />
  ) : null;

  if (!isReady) {
    return (
      <Screen contentClassName="pt-space-xl pb-tab-bar">
        {heading}
        <AnalyticsLoadState isLoading={dashboard.isLoading} onRetry={dashboard.retry} />
      </Screen>
    );
  }

  if (!dashboard.hasStatements || !summary) {
    return (
      <Screen contentClassName="pt-space-xl pb-tab-bar">
        {heading}
        {refreshNotice}
        <StatementImportIntro
          className="mt-space-5xl"
          title={ANALYTICS_MESSAGES.emptyTitle}
          body={ANALYTICS_MESSAGES.emptyBody}
        />
        <View className="flex-1 justify-end gap-space-lg pt-space-4xl">
          <Button
            icon={Upload}
            title={ANALYTICS_MESSAGES.choosePdf}
            onPress={dashboard.openImport}
          />
          <Button
            title={SPLIT_SPENDING_MESSAGES.open}
            variant="link"
            onPress={() => router.navigate("/analytics/split")}
          />
          <StatementPrivacyNote />
        </View>
      </Screen>
    );
  }

  return (
    <Screen contentClassName="pt-space-xl pb-tab-bar">
      {heading}
      {dashboard.unreadableCount > 0 ? (
        <Notice
          className="mt-space-md"
          message={ANALYTICS_MESSAGES.unreadable(dashboard.unreadableCount)}
        />
      ) : null}

      <SegmentedControl
        className="mt-space-xl"
        segments={SEGMENTS}
        value={view}
        onChange={setView}
      />
      {view === "shared" ? (
        <SharedSpending month={summary.month} />
      ) : (
        <>
          {refreshNotice}
          <CardSpending dashboard={dashboard} summary={summary} />
        </>
      )}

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
