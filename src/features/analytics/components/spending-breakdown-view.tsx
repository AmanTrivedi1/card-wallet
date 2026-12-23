import { useState } from "react";
import { Text, View } from "react-native";
import { DonutChart } from "./donut-chart";
import { BreakdownRow } from "./breakdown-row";
import { PeriodButton } from "./period-button";
import { Screen } from "@/components/ui/screen";
import { AccentText } from "@/components/ui/accent-text";
import { BackButton } from "@/components/ui/back-button";
import { SelectSheet } from "@/components/ui/select-sheet";
import { AnalyticsLoadState } from "./analytics-load-state";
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

  if (breakdown.isLoading || breakdown.hasFailed || !month) {
    return (
      <Screen contentClassName="pt-space-xl">
        <BackButton fallback="/analytics" />
        <AnalyticsLoadState isLoading={breakdown.isLoading} onRetry={breakdown.retry} />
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
    <Screen contentClassName="pt-space-xl">
      <BackButton fallback="/analytics" />
      <Text className="mt-space-md font-body text-caption text-muted-foreground">
        {formatMonth(month)}
      </Text>
      <Text className="mt-space-2xs font-display text-display-md tracking-display text-foreground">
        {BREAKDOWN_MESSAGES.titleStart}
        <AccentText>{BREAKDOWN_MESSAGES.titleAccent}</AccentText>
      </Text>
      {breakdown.isRefetchError ? <CardRefreshNotice onRetry={breakdown.retry} /> : null}

      <PeriodButton
        isOutlined
        className="mt-space-lg justify-between"
        label={selectedCard ? getCardLabel(selectedCard) : ANALYTICS_MESSAGES.allCards}
        accessibilityHint={BREAKDOWN_MESSAGES.chooseCard}
        onPress={() => setIsCardSheetOpen(true)}
      />
      <SegmentedControl
        className="mt-space-sm"
        segments={[
          { value: "categories", label: BREAKDOWN_MESSAGES.categories },
          { value: "merchants", label: BREAKDOWN_MESSAGES.merchants },
        ]}
        value={breakdown.view}
        onChange={breakdown.selectView}
      />

      {isEmpty ? (
        <Text className="mt-space-3xl font-body text-caption text-muted-foreground">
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
            <Text className="mt-space-xl font-display text-display-sm tracking-display text-foreground">
              {total}
            </Text>
          )}
          {shares === null ? (
            <Text className="mt-space-xs font-body text-caption text-muted-foreground">
              {BREAKDOWN_MESSAGES.sharesUnavailable}
            </Text>
          ) : null}

          <View className="mt-space-xl mb-space-md rounded-xl border border-border bg-card">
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
          </View>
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
