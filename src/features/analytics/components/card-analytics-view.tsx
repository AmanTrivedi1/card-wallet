import { useState } from "react";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { Screen } from "@/components/ui/screen";
import { Pressable, Text, View } from "react-native";
import { ICON_SIZE, ICON_STROKE } from "@/theme/icons";
import { CategorySpendRow } from "./category-spend-row";
import { EmptyState } from "@/components/ui/empty-state";
import { FieldLabel } from "@/components/ui/field-label";
import { SelectSheet } from "@/components/ui/select-sheet";
import { AnalyticsLoadState } from "./analytics-load-state";
import { FilterButton } from "@/components/ui/filter-button";
import { ScreenHeader } from "@/components/ui/screen-header";
import { StatusScreen } from "@/components/ui/status-screen";
import { ChevronRight, CreditCard } from "lucide-react-native";
import { formatPaise } from "@/features/statements/utils/money";
import { CardAnalyticsSkeleton } from "./card-analytics-skeleton";
import { getCardTitle } from "@/features/cards/utils/card-format";
import { statementIllustration } from "@/components/ui/illustrations";
import { NetworkMark } from "@/features/cards/components/network-mark";
import { periodId, periodLabel } from "@/features/analytics/utils/periods";
import { CardRefreshNotice } from "@/features/cards/components/card-refresh-notice";
import type { CardAnalyticsState } from "@/features/analytics/hooks/use-card-analytics";
import { StatementTransactionRow } from "@/features/statements/components/statement-transaction-row";
import {
  ANALYTICS_MESSAGES,
  CARD_ANALYTICS_MESSAGES,
} from "@/features/analytics/analytics.messages";

const BACK_TO_ANALYTICS = { label: CARD_ANALYTICS_MESSAGES.back, href: "/analytics" } as const;

export type CardAnalyticsViewProps = {
  analytics: CardAnalyticsState;
};

export function CardAnalyticsView({ analytics }: CardAnalyticsViewProps) {
  const { colors } = useTheme();
  const [isPeriodSheetOpen, setIsPeriodSheetOpen] = useState(false);
  const { card, period } = analytics;

  if (analytics.isLoading || analytics.hasFailed) {
    return (
      <Screen>
        <ScreenHeader
          back="/analytics"
          title={CARD_ANALYTICS_MESSAGES.titleStart}
          accent={CARD_ANALYTICS_MESSAGES.titleAccent}
          action={<FilterButton />}
        />
        <AnalyticsLoadState
          isLoading={analytics.isLoading}
          skeleton={<CardAnalyticsSkeleton />}
          onRetry={analytics.retry}
        />
      </Screen>
    );
  }
  if (!card || !period) {
    return (
      <StatusScreen
        title={CARD_ANALYTICS_MESSAGES.notFoundTitle}
        message={CARD_ANALYTICS_MESSAGES.notFound}
        action={BACK_TO_ANALYTICS}
      />
    );
  }

  const name = getCardTitle(card);
  const maxCategory = analytics.byCategory[0]?.paise ?? 0;

  return (
    <Screen>
      <ScreenHeader
        back="/analytics"
        title={CARD_ANALYTICS_MESSAGES.titleStart}
        accent={CARD_ANALYTICS_MESSAGES.titleAccent}
        subtitle={periodLabel(period)}
        action={
          <FilterButton value={periodLabel(period)} onPress={() => setIsPeriodSheetOpen(true)} />
        }
      />
      {analytics.isRefetchError ? (
        <CardRefreshNotice isRetrying={analytics.isRetrying} onRetry={analytics.retry} />
      ) : null}
      <Card variant="summary" className="mt-space-lg">
        <View className="flex-row items-center gap-space-md">
          <View className="h-12 w-16 items-center justify-center rounded-lg border border-border bg-background">
            {card.network !== "other" ? (
              <NetworkMark network={card.network} width={34} />
            ) : (
              <CreditCard
                color={colors.accent}
                size={ICON_SIZE.xl}
                strokeWidth={ICON_STROKE.line}
              />
            )}
          </View>
          <View className="flex-1">
            <Text numberOfLines={1} className="type-item text-foreground">
              {name}
            </Text>
            <Text className="mt-space-3xs type-caption text-muted-foreground">
              •• {card.lastFour}
            </Text>
          </View>
        </View>
        <Text className="mt-space-lg type-amount text-foreground">
          {formatPaise(analytics.totalPaise)}
        </Text>
        <Text className="type-description text-muted-foreground">
          {CARD_ANALYTICS_MESSAGES.transactionCount(analytics.spendingCount)}
        </Text>
      </Card>

      {analytics.byCategory.length > 0 ? (
        <>
          <FieldLabel
            className="mt-space-3xl mb-space-sm"
            label={CARD_ANALYTICS_MESSAGES.byCategory}
          />
          <Card className="gap-space-lg">
            {analytics.byCategory.map((spend) => (
              <CategorySpendRow
                key={spend.category}
                category={spend.category}
                paise={spend.paise}
                maxPaise={maxCategory}
              />
            ))}
          </Card>
        </>
      ) : (
        <EmptyState
          className="mt-space-xl"
          illustration={statementIllustration}
          title={ANALYTICS_MESSAGES.noSpendingTitle}
          accent={ANALYTICS_MESSAGES.noSpendingAccent}
          description={ANALYTICS_MESSAGES.noSpendingHint}
        />
      )}

      {analytics.recent.length > 0 ? (
        <>
          <View className="mt-space-3xl mb-space-sm flex-row items-center justify-between">
            <FieldLabel label={CARD_ANALYTICS_MESSAGES.recentTransactions} />
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={analytics.openTransactions}
              className="flex-row items-center gap-space-2xs active:opacity-70"
            >
              <Text className="type-medium text-accent">{CARD_ANALYTICS_MESSAGES.viewAll}</Text>
              <ChevronRight color={colors.accent} size={ICON_SIZE.sm} />
            </Pressable>
          </View>
          <View className="gap-space-sm pb-space-md">
            {analytics.recent.map((transaction) => (
              <StatementTransactionRow
                key={transaction.key}
                transaction={transaction}
                category={transaction.appCategory}
              />
            ))}
          </View>
        </>
      ) : null}

      <SelectSheet
        isOpen={isPeriodSheetOpen}
        title={CARD_ANALYTICS_MESSAGES.choosePeriod}
        options={analytics.options.map((option) => ({ id: option.id, label: option.label }))}
        selectedId={periodId(period)}
        onSelect={(id) => {
          const option = analytics.options.find((candidate) => candidate.id === id);
          if (option) {
            analytics.selectPeriod(option.period);
          }
        }}
        onClose={() => setIsPeriodSheetOpen(false)}
      />
    </Screen>
  );
}
