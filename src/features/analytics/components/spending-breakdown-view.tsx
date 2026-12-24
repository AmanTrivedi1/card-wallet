import { useState } from "react";
import { Text, View } from "react-native";
import { DonutChart } from "./donut-chart";
import { Card } from "@/components/ui/card";
import { BreakdownRow } from "./breakdown-row";
import { PeriodButton } from "./period-button";
import { Screen } from "@/components/ui/screen";
import { Skeleton } from "@/components/ui/skeleton";
import { BreakdownSkeleton } from "./breakdown-skeleton";
import { SelectSheet } from "@/components/ui/select-sheet";
import { AnalyticsLoadState } from "./analytics-load-state";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { formatMonth } from "@/features/analytics/utils/months";
import { formatPaise } from "@/features/statements/utils/money";
import { getCardLabel } from "@/features/cards/utils/card-format";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { APP_CATEGORY_LABELS } from "@/features/statements/statements.messages";
import { useCategoryColors } from "@/features/analytics/hooks/use-category-colors";
import { CardRefreshNotice } from "@/features/cards/components/card-refresh-notice";
import type { SpendingBreakdownState } from "@/features/analytics/hooks/use-spending-breakdown";
import { ANALYTICS_MESSAGES, BREAKDOWN_MESSAGES } from "@/features/analytics/analytics.messages";

const ALL_CARDS_ID = "all";

export type SpendingBreakdownViewProps = {
  breakdown: SpendingBreakdownState;
};

export function SpendingBreakdownView({ breakdown }: SpendingBreakdownViewProps) {
  const colorOf = useCategoryColors();
  const [isCardSheetOpen, setIsCardSheetOpen] = useState(false);
  const { month } = breakdown;

  const tabs = (
    <SegmentedControl
      className="mt-space-sm"
      segments={[
        { value: "categories", label: BREAKDOWN_MESSAGES.categories },
        { value: "merchants", label: BREAKDOWN_MESSAGES.merchants },
      ]}
      value={breakdown.view}
      onChange={breakdown.selectView}
    />
  );

  if (breakdown.isLoading || breakdown.hasFailed || !month) {
    return (
      <Screen>
        <ScreenHeader
          back="/analytics"
          title={BREAKDOWN_MESSAGES.titleStart}
          accent={BREAKDOWN_MESSAGES.titleAccent}
        />
        {breakdown.isLoading ? (
          <>
            <SkeletonGroup isSilent>
              <Skeleton text="type-description" className="mt-space-xs w-1/3" />
              <Skeleton className="mt-space-lg h-11 rounded-xl" />
            </SkeletonGroup>
            {tabs}
          </>
        ) : null}
        <AnalyticsLoadState
          isLoading={breakdown.isLoading}
          skeleton={<BreakdownSkeleton view={breakdown.view} />}
          onRetry={breakdown.retry}
        />
      </Screen>
    );
  }

  const selectedCard = breakdown.cards.find((card) => card.id === breakdown.cardId);
  const cardOptions = [
    { id: ALL_CARDS_ID, label: ANALYTICS_MESSAGES.allCards },
    ...breakdown.cards.map((card) => ({ id: card.id, label: getCardLabel(card) })),
  ];
  const isCategories = breakdown.view === "categories";
  const shares = isCategories ? breakdown.categoryShares : breakdown.merchantShares;
  const isEmpty = isCategories
    ? breakdown.categories.length === 0
    : breakdown.merchants.length === 0;
  const total = formatPaise(breakdown.totalPaise);

  return (
    <Screen>
      <ScreenHeader
        back="/analytics"
        title={BREAKDOWN_MESSAGES.titleStart}
        accent={BREAKDOWN_MESSAGES.titleAccent}
        subtitle={formatMonth(month)}
      />
      {breakdown.isRefetchError ? (
        <CardRefreshNotice isRetrying={breakdown.isRetrying} onRetry={breakdown.retry} />
      ) : null}

      <PeriodButton
        isOutlined
        className="mt-space-lg justify-between"
        label={selectedCard ? getCardLabel(selectedCard) : ANALYTICS_MESSAGES.allCards}
        accessibilityHint={BREAKDOWN_MESSAGES.chooseCard}
        onPress={() => setIsCardSheetOpen(true)}
      />
      {tabs}

      {isEmpty ? (
        <Text className="mt-space-3xl type-caption text-muted-foreground">
          {ANALYTICS_MESSAGES.noSpending}
        </Text>
      ) : (
        <>
          {isCategories && breakdown.categoryShares ? (
            <View className="mt-space-xl">
              <DonutChart
                slices={breakdown.categoryShares.map((row) => ({
                  id: row.category,
                  share: row.share,
                  color: colorOf(row.category),
                }))}
                centerValue={total}
                centerLabel={BREAKDOWN_MESSAGES.netSpend}
                accessibilityLabel={`${BREAKDOWN_MESSAGES.netSpend} ${total}`}
              />
            </View>
          ) : (
            <Text className="mt-space-xl type-amount-sm text-foreground">{total}</Text>
          )}
          {shares === null ? (
            <Text className="mt-space-xs type-caption text-muted-foreground">
              {BREAKDOWN_MESSAGES.sharesUnavailable}
            </Text>
          ) : null}

          <Card variant="flush" className="mt-space-xl mb-space-md">
            {isCategories
              ? breakdown.categories.map((row, index) => (
                  <BreakdownRow
                    key={row.category}
                    label={APP_CATEGORY_LABELS[row.category]}
                    amount={formatPaise(row.paise)}
                    share={breakdown.categoryShares?.[index]?.share ?? null}
                    color={colorOf(row.category)}
                    hasDivider={index > 0}
                    onPress={() => breakdown.openCategory(row.category)}
                  />
                ))
              : breakdown.merchants.map((row, index) => (
                  <BreakdownRow
                    key={row.merchant}
                    label={row.name}
                    detail={BREAKDOWN_MESSAGES.merchantCount(row.count)}
                    amount={formatPaise(row.paise)}
                    share={breakdown.merchantShares?.[index]?.share ?? null}
                    hasDivider={index > 0}
                  />
                ))}
          </Card>
        </>
      )}

      <SelectSheet
        isOpen={isCardSheetOpen}
        title={BREAKDOWN_MESSAGES.chooseCard}
        options={cardOptions}
        selectedId={breakdown.cardId ?? ALL_CARDS_ID}
        onSelect={(id) => breakdown.selectCard(id === ALL_CARDS_ID ? null : id)}
        onClose={() => setIsCardSheetOpen(false)}
      />
    </Screen>
  );
}
