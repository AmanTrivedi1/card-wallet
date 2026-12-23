import { useState } from "react";
import { useTheme } from "@/theme/use-theme";
import { PeriodButton } from "./period-button";
import { Screen } from "@/components/ui/screen";
import { Pressable, Text, View } from "react-native";
import { CategorySpendRow } from "./category-spend-row";
import { AccentText } from "@/components/ui/accent-text";
import { BackButton } from "@/components/ui/back-button";
import { FieldLabel } from "@/components/ui/field-label";
import { SelectSheet } from "@/components/ui/select-sheet";
import { AnalyticsLoadState } from "./analytics-load-state";
import { StatusScreen } from "@/components/ui/status-screen";
import { ChevronRight, CreditCard } from "lucide-react-native";
import { formatPaise } from "@/features/statements/utils/money";
import { getCardTitle } from "@/features/cards/utils/card-format";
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
      <Screen contentClassName="pt-space-xl">
        <BackButton fallback="/analytics" />
        <AnalyticsLoadState isLoading={analytics.isLoading} onRetry={analytics.retry} />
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
    <Screen contentClassName="pt-space-xl">
      <View className="flex-row items-center justify-between gap-space-sm">
        <BackButton fallback="/analytics" />
        <PeriodButton
          isOutlined
          label={periodLabel(period)}
          accessibilityHint={CARD_ANALYTICS_MESSAGES.choosePeriod}
          onPress={() => setIsPeriodSheetOpen(true)}
        />
      </View>
      <Text className="mt-space-md font-display text-display-md tracking-display text-foreground">
        {CARD_ANALYTICS_MESSAGES.titleStart}
        <AccentText>{CARD_ANALYTICS_MESSAGES.titleAccent}</AccentText>
      </Text>
      {analytics.isRefetchError ? <CardRefreshNotice onRetry={analytics.retry} /> : null}

      <View className="mt-space-lg rounded-2xl border border-border bg-card p-space-lg">
        <View className="flex-row items-center gap-space-md">
          <View className="h-12 w-16 items-center justify-center rounded-lg border border-border bg-background">
            {card.network !== "other" ? (
              <NetworkMark network={card.network} width={34} />
            ) : (
              <CreditCard color={colors.accent} size={22} strokeWidth={1.8} />
            )}
          </View>
          <View className="flex-1">
            <Text numberOfLines={1} className="font-body-semibold text-base text-foreground">
              {name}
            </Text>
            <Text className="mt-space-3xs font-body text-caption text-muted-foreground">
              •• {card.lastFour}
            </Text>
          </View>
        </View>
        <Text className="mt-space-lg font-display text-display-md tracking-display text-foreground">
          {formatPaise(analytics.totalPaise)}
        </Text>
        <Text className="font-body text-sm text-muted-foreground">
          {CARD_ANALYTICS_MESSAGES.transactionCount(analytics.spendingCount)}
        </Text>
      </View>

      {analytics.byCategory.length > 0 ? (
        <>
          <FieldLabel
            className="mt-space-3xl mb-space-sm"
            label={CARD_ANALYTICS_MESSAGES.byCategory}
          />
          <View className="gap-space-lg rounded-xl border border-border bg-card p-card">
            {analytics.byCategory.map((spend) => (
              <CategorySpendRow
                key={spend.category}
                category={spend.category}
                paise={spend.paise}
                maxPaise={maxCategory}
              />
            ))}
          </View>
        </>
      ) : (
        <Text className="mt-space-3xl font-body text-caption text-muted-foreground">
          {ANALYTICS_MESSAGES.noSpending}
        </Text>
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
              <Text className="font-body-medium text-sm text-accent">
                {CARD_ANALYTICS_MESSAGES.viewAll}
              </Text>
              <ChevronRight color={colors.accent} size={16} strokeWidth={2} />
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
