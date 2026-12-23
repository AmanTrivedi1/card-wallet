import { useState } from "react";
import { router } from "expo-router";
import { useAnalyticsData } from "./use-analytics-data";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";
import { initialMonth } from "@/features/analytics/utils/periods";
import type { AppCategory } from "@/features/statements/statements.types";
import { TOP_MERCHANT_COUNT } from "@/features/analytics/analytics.constants";
import {
  filterTransactions,
  sharesOf,
  spendByCategory,
  spendByMerchant,
  totalSpend,
} from "@/features/analytics/utils/aggregate";

export type BreakdownView = "categories" | "merchants";

export function useSpendingBreakdown(monthParam: unknown, cardParam: unknown) {
  useSensitiveScreen();
  const data = useAnalyticsData();
  const month = initialMonth(monthParam, data.months);
  const [cardId, setCardId] = useState<string | null>(
    typeof cardParam === "string" ? cardParam : null,
  );
  const [view, setView] = useState<BreakdownView>("categories");

  const transactions = month
    ? filterTransactions(data.transactions, { period: { kind: "month", month }, cardId })
    : [];
  const categories = spendByCategory(transactions);
  const merchants = spendByMerchant(transactions).slice(0, TOP_MERCHANT_COUNT);

  return {
    isLoading: data.isLoading,
    hasFailed: data.hasFailed,
    isRefetchError: data.isRefetchError,
    isRetrying: data.isRetrying,
    retry: data.retry,
    month,
    cards: data.cards,
    cardId,
    selectCard: setCardId,
    view,
    selectView: setView,
    totalPaise: totalSpend(transactions),
    categories,
    categoryShares: sharesOf(categories),
    merchants,
    merchantShares: sharesOf(merchants),
    openCategory: (category: AppCategory) => {
      if (month) {
        router.navigate({
          pathname: "/analytics/transactions",
          params: { month, category, ...(cardId ? { cardId } : {}) },
        });
      }
    },
  };
}

export type SpendingBreakdownState = ReturnType<typeof useSpendingBreakdown>;
