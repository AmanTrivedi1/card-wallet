import { useState } from "react";
import { router } from "expo-router";
import { useAnalyticsData } from "./use-analytics-data";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";
import type { MonthKey } from "@/features/analytics/analytics.types";
import { summarizeMonth } from "@/features/analytics/utils/month-summary";
import { TOP_CATEGORY_COUNT, TREND_MONTHS } from "@/features/analytics/analytics.constants";

export function useAnalyticsDashboard() {
  useSensitiveScreen();
  const data = useAnalyticsData();
  const [chosenMonth, setChosenMonth] = useState<MonthKey | null>(null);
  const month = chosenMonth ?? data.months[0] ?? null;
  const summary = month
    ? summarizeMonth({
        transactions: data.transactions,
        spans: data.spans,
        cardIds: data.cards.map((card) => card.id),
        month,
        trendMonths: TREND_MONTHS,
      })
    : null;

  return {
    isLoading: data.isLoading,
    hasFailed: data.hasFailed,
    isRefetchError: data.isRefetchError,
    isRetrying: data.isRetrying,
    retry: data.retry,
    hasStatements: data.statements.length > 0,
    unreadableCount: data.unreadableCount,
    months: data.months,
    summary,
    cardSpends: (summary?.byCard ?? []).flatMap((spend) => {
      const card = data.cards.find((candidate) => candidate.id === spend.cardId);
      return card ? [{ ...spend, card }] : [];
    }),
    topCategories: (summary?.byCategory ?? []).slice(0, TOP_CATEGORY_COUNT),
    selectMonth: setChosenMonth,
    openImport: () => router.navigate("/statements/import"),
    openCard: (cardId: string) => {
      if (month) {
        router.navigate({ pathname: "/analytics/cards/[cardId]", params: { cardId, month } });
      }
    },
    openBreakdown: () => {
      if (month) {
        router.navigate({ pathname: "/analytics/breakdown", params: { month } });
      }
    },
  };
}

export type AnalyticsDashboardState = ReturnType<typeof useAnalyticsDashboard>;
