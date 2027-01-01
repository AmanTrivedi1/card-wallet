import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { CardSpending } from "./card-spending";
import { PeriodButton } from "./period-button";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { Plus, Upload } from "lucide-react-native";
import { SharedSpending } from "./shared-spending";
import { IconButton } from "@/components/ui/icon-button";
import { EmptyState } from "@/components/ui/empty-state";
import { SelectSheet } from "@/components/ui/select-sheet";
import { AnalyticsLoadState } from "./analytics-load-state";
import { ScreenHeader } from "@/components/ui/screen-header";
import { CardSpendingSkeleton } from "./card-spending-skeleton";
import { formatMonth } from "@/features/analytics/utils/months";
import { SharedSpendingSkeleton } from "./shared-spending-skeleton";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { statementIllustration } from "@/components/ui/illustrations";
import { GmailPrompt } from "@/features/statements/components/gmail-prompt";
import { CardRefreshNotice } from "@/features/cards/components/card-refresh-notice";
import { StatementPrivacyNote } from "@/features/statements/components/statement-privacy-note";
import { FoundStatementsButton } from "@/features/statements/components/found-statements-button";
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
  const [view, setView] = useState<SpendView>("card");
  const [isMonthSheetOpen, setIsMonthSheetOpen] = useState(false);
  const { summary } = dashboard;
  const isReady = !dashboard.isLoading && !dashboard.hasFailed;

  const heading = (
    <ScreenHeader
      title={ANALYTICS_MESSAGES.titleStart}
      accent={ANALYTICS_MESSAGES.titleAccent}
      context={
        summary ? (
          <PeriodButton
            label={formatMonth(summary.month)}
            accessibilityHint={ANALYTICS_MESSAGES.chooseMonth}
            onPress={() => setIsMonthSheetOpen(true)}
          />
        ) : (
          ANALYTICS_MESSAGES.eyebrow
        )
      }
      action={
        <View className="flex-row gap-space-xs">
          <FoundStatementsButton />
          {summary || dashboard.isLoading ? (
            <IconButton
              icon={Plus}
              label={ANALYTICS_MESSAGES.importStatement}
              variant="outline"
              disabled={!summary}
              onPress={dashboard.openImport}
            />
          ) : null}
        </View>
      }
    />
  );

  const refreshNotice = dashboard.isRefetchError ? (
    <CardRefreshNotice isRetrying={dashboard.isRetrying} onRetry={dashboard.retry} />
  ) : null;

  const tabs = (
    <SegmentedControl className="mt-space-xl" segments={SEGMENTS} value={view} onChange={setView} />
  );

  if (!isReady) {
    return (
      <Screen contentClassName="pb-tab-bar">
        {heading}
        {dashboard.isLoading ? tabs : null}
        <AnalyticsLoadState
          isLoading={dashboard.isLoading}
          skeleton={view === "shared" ? <SharedSpendingSkeleton /> : <CardSpendingSkeleton />}
          onRetry={dashboard.retry}
        />
      </Screen>
    );
  }

  if (!dashboard.hasStatements || !summary) {
    return (
      <Screen contentClassName="pb-tab-bar">
        {heading}
        {refreshNotice}
        <GmailPrompt className="mt-space-xl" />
        <EmptyState
          className="flex-1"
          illustration={statementIllustration}
          title={ANALYTICS_MESSAGES.emptyTitle}
          accent={ANALYTICS_MESSAGES.emptyAccent}
          description={ANALYTICS_MESSAGES.emptyBody}
        >
          <Button
            icon={Upload}
            title={ANALYTICS_MESSAGES.choosePdf}
            onPress={dashboard.openImport}
          />
          <StatementPrivacyNote />
          <Button
            title={SPLIT_SPENDING_MESSAGES.open}
            variant="link"
            onPress={() => router.navigate("/analytics/split")}
          />
        </EmptyState>
      </Screen>
    );
  }

  return (
    <Screen contentClassName="pb-tab-bar">
      {heading}
      {dashboard.unreadableCount > 0 ? (
        <Notice
          className="mt-space-md"
          message={ANALYTICS_MESSAGES.unreadable(dashboard.unreadableCount)}
        />
      ) : null}

      {tabs}
      {view === "shared" ? (
        <SharedSpending month={summary.month} />
      ) : (
        <>
          {refreshNotice}
          <GmailPrompt className="mt-space-xl" />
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
