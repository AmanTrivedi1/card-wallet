import { useState } from "react";
import { useAnalyticsData } from "./use-analytics-data";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";
import { groupByDate } from "@/features/analytics/utils/group-by-date";
import { filterTransactions } from "@/features/analytics/utils/aggregate";
import type { AppCategory } from "@/features/statements/statements.types";
import type { AnalyticsPeriod } from "@/features/analytics/analytics.types";
import { APP_CATEGORIES } from "@/features/statements/statements.constants";
import { describeCardFilters } from "@/features/analytics/utils/describe-filters";
import { initialMonth, periodId, periodOptions } from "@/features/analytics/utils/periods";

export type TransactionFilters = {
  periodId: string | null;
  cardId: string | null;
  category: AppCategory | null;
};

type RouteParams = {
  month?: string;
  statementId?: string;
  cardId?: string;
  category?: string;
};

const isCategory = (value: unknown): value is AppCategory =>
  APP_CATEGORIES.includes(value as AppCategory);

export function useAnalyticsTransactions(params: RouteParams) {
  useSensitiveScreen();
  const data = useAnalyticsData();
  const options = periodOptions(data.spans, true);
  const statementPeriod = options.find(
    (option) =>
      option.period.kind === "statement" && option.period.statementId === params.statementId,
  )?.period;
  const month = initialMonth(params.month, data.months);
  const [chosenPeriod, setChosenPeriod] = useState<AnalyticsPeriod | null>(null);
  const [cardId, setCardId] = useState<string | null>(params.cardId ?? null);
  const [category, setCategory] = useState<AppCategory | null>(
    isCategory(params.category) ? params.category : null,
  );
  const [search, setSearch] = useState("");
  const [isFiltering, setIsFiltering] = useState(false);
  const period: AnalyticsPeriod | null =
    chosenPeriod ?? statementPeriod ?? (month ? { kind: "month", month } : null);

  const selectedPeriodId = period && periodId(period);

  const transactions = period
    ? filterTransactions(data.transactions, { period, cardId, category, search })
    : [];

  const isFiltered = cardId !== null || category !== null;
  const clearFilters = () => {
    setCardId(null);
    setCategory(null);
  };

  return {
    isLoading: data.isLoading,
    hasFailed: data.hasFailed,
    isRefetchError: data.isRefetchError,
    isRetrying: data.isRetrying,
    retry: data.retry,
    cards: data.cards,
    summary:
      period &&
      describeCardFilters({
        period,
        card: data.cards.find((card) => card.id === cardId),
        category,
      }),
    isFiltered,
    clearFilters,
    hasSearchOrFilter: isFiltered || search.trim() !== "",
    clearAll: () => {
      clearFilters();
      setSearch("");
    },
    isFiltering,
    openFilters: () => setIsFiltering(true),
    closeFilters: () => setIsFiltering(false),
    filters: { periodId: selectedPeriodId, cardId, category },
    periodOptions: options.filter(
      ({ id, period: { kind } }) => kind === "month" || id === selectedPeriodId,
    ),
    applyFilters: (next: TransactionFilters) => {
      setChosenPeriod(options.find(({ id }) => id === next.periodId)?.period ?? null);
      setCardId(next.cardId);
      setCategory(next.category);
      setIsFiltering(false);
    },
    search,
    setSearch,
    items: groupByDate(transactions),
    isEmpty: transactions.length === 0,
  };
}

export type AnalyticsTransactionsState = ReturnType<typeof useAnalyticsTransactions>;
