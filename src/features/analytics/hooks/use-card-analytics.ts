import { useState } from "react";
import { router } from "expo-router";
import { useAnalyticsData } from "./use-analytics-data";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";
import type { AnalyticsPeriod } from "@/features/analytics/analytics.types";
import { initialMonth, periodOptions } from "@/features/analytics/utils/periods";
import { RECENT_TRANSACTION_COUNT } from "@/features/analytics/analytics.constants";
import {
  filterTransactions,
  isSpending,
  spendByCategory,
  totalSpend,
} from "@/features/analytics/utils/aggregate";

export function useCardAnalytics(cardId: string, monthParam: unknown) {
  useSensitiveScreen();
  const data = useAnalyticsData();
  const [chosenPeriod, setChosenPeriod] = useState<AnalyticsPeriod | null>(null);
  const card = data.cards.find((candidate) => candidate.id === cardId) ?? null;
  const spans = data.spans.filter((span) => span.cardId === cardId);
  const options = periodOptions(spans, true);
  const fallbackMonth = initialMonth(
    monthParam,
    options.flatMap((option) => (option.period.kind === "month" ? [option.period.month] : [])),
  );
  const period: AnalyticsPeriod | null =
    chosenPeriod ?? (fallbackMonth ? { kind: "month", month: fallbackMonth } : null);

  const transactions = period ? filterTransactions(data.transactions, { period, cardId }) : [];
  const spending = transactions.filter(isSpending);

  return {
    isLoading: data.isLoading,
    hasFailed: data.hasFailed,
    isRefetchError: data.isRefetchError,
    isRetrying: data.isRetrying,
    retry: data.retry,
    card,
    period,
    options,
    selectPeriod: setChosenPeriod,
    totalPaise: totalSpend(transactions),
    spendingCount: spending.length,
    byCategory: spendByCategory(transactions),
    recent: [...spending]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, RECENT_TRANSACTION_COUNT),
    openTransactions: () => {
      if (!period) {
        return;
      }
      router.navigate({
        pathname: "/analytics/transactions",
        params:
          period.kind === "month"
            ? { month: period.month, cardId }
            : { statementId: period.statementId, cardId },
      });
    },
  };
}

export type CardAnalyticsState = ReturnType<typeof useCardAnalytics>;
