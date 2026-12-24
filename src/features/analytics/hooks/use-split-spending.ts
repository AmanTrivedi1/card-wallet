import { z } from "zod";
import { useState } from "react";
import { router, usePreventRemove } from "expo-router";
import { shiftMonth } from "@/features/analytics/utils/months";
import { sharesOf } from "@/features/analytics/utils/aggregate";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";
import type { Currency } from "@/features/split/shared/currencies";
import type { MonthKey } from "@/features/analytics/analytics.types";
import { useBalances } from "@/features/split/balances/hooks/use-balances";
import { useSpending } from "@/features/split/spending/hooks/use-spending";
import { describeSpendingFilters } from "@/features/analytics/utils/describe-filters";
import { monthSchema, type SpendingRow } from "@/features/split/spending/spending.schemas";
import {
  balanceIn,
  currenciesIn,
  filterSpending,
  inGroup,
  shareByCategory,
  shareTrend,
  sumSpending,
} from "@/features/analytics/utils/split-spending";

const viewSchema = z.enum(["trends", "categories", "totals"]).catch("trends");
export type SplitSpendingTab = z.infer<typeof viewSchema>;

const paramsSchema = z.object({
  group: z.uuid().nullable().catch(null),
  month: monthSchema.nullable().catch(null),
  view: viewSchema,
});

export type SpendingFilters = {
  groupId: string | null;
  month: MonthKey | null;
  currency: Currency;
};

export function useSplitSpending(params: unknown) {
  useSensitiveScreen();
  const [initial] = useState(() => paramsSchema.parse(params));
  const [view, setView] = useState(initial.view);
  const [requestedGroup, selectGroup] = useState(initial.group);
  const [month, selectMonth] = useState<MonthKey | null>(initial.month);
  const [requestedCurrency, selectCurrency] = useState<Currency | null>(null);
  const [isFiltering, setIsFiltering] = useState(false);
  usePreventRemove(isFiltering, () => setIsFiltering(false));
  const spending = useSpending();
  const balances = useBalances();

  const groups = balances.data?.groups;
  const groupOptions = Array.from(groups ?? [], ([id, [row]]) => ({
    id,
    label: row?.ledger.name ?? "",
  }));

  const groupId = requestedGroup && groups?.has(requestedGroup) ? requestedGroup : null;
  const all = spending.data ?? [];
  const scoped = inGroup(all, groupId);
  const currencies = currenciesIn(scoped);
  const currency = currencies.find((code) => code === requestedCurrency) ?? currencies[0] ?? "INR";
  const everyMonth = filterSpending(all, { groupId, month: null, currency });
  const rows = month ? everyMonth.filter((row) => row.month === month) : everyMonth;
  const categories = shareByCategory(rows);
  const totals = sumSpending(rows);
  const previousMonth = month
    ? everyMonth.filter((row) => row.month === shiftMonth(month, -1))
    : [];

  const openSearch = (category?: SpendingRow["category"]) =>
    router.navigate({
      pathname: "/split/search",
      params: {
        currency,
        ...(groupId && { group: groupId }),
        ...(month && { month }),
        ...(category && { category }),
      },
    });

  return {
    isLoading: spending.isPending || balances.isPending,
    hasData: Boolean(spending.data && balances.data),
    hasFailed: spending.isError || balances.isError,
    isRetrying: spending.isFetching || balances.isFetching,
    retry: () => {
      void spending.refetch();
      void balances.refetch();
    },
    isEmpty: scoped.length === 0,
    view,
    setView,
    summary: describeSpendingFilters({
      groupName: groupOptions.find(({ id }) => id === groupId)?.label,
      month,
      currency: currencies.length > 1 ? currency : null,
    }),
    isFiltered: groupId !== null || month !== null,
    isFiltering,
    openFilters: () => setIsFiltering(true),
    filters: { groupId, month, currency },
    groups: groupOptions,
    optionsFor: (chosenGroupId: string | null) => {
      const groupRows = inGroup(all, chosenGroupId);
      return {
        months: Array.from(new Set(groupRows.map((row) => row.month))).reverse(),
        currencies: currenciesIn(groupRows),
      };
    },
    applyFilters: (next: SpendingFilters) => {
      selectGroup(next.groupId);
      selectMonth(next.month);
      selectCurrency(next.currency);
      setIsFiltering(false);
    },
    month,
    selectMonth,
    currency,
    totals,
    changeFromLastMonth: totals.share - sumSpending(previousMonth).share,
    trend: shareTrend(everyMonth, month),
    categories,
    categoryShares: sharesOf(categories),
    balance: balances.data ? balanceIn(balances.data, groupId, currency) : null,
    openSearch,
  };
}
export type SplitSpendingState = ReturnType<typeof useSplitSpending>;
