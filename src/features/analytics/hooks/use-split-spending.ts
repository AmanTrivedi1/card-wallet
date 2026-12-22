import { router } from "expo-router";
import { useState } from "react";
import { z } from "zod";
import type { MonthKey } from "@/features/analytics/analytics.types";
import { sharesOf } from "@/features/analytics/utils/aggregate";
import { shiftMonth } from "@/features/analytics/utils/months";
import {
  balanceIn,
  currenciesIn,
  filterSpending,
  inGroup,
  shareByCategory,
  shareTrend,
  sumSpending,
} from "@/features/analytics/utils/split-spending";
import { useBalances } from "@/features/split/balances/hooks/use-balances";
import type { Currency } from "@/features/split/shared/currencies";
import { useSpending } from "@/features/split/spending/hooks/use-spending";
import { monthSchema, type SpendingRow } from "@/features/split/spending/spending.schemas";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";

const viewSchema = z.enum(["trends", "categories", "totals"]).catch("trends");
export type SplitSpendingTab = z.infer<typeof viewSchema>;

const paramsSchema = z.object({
  group: z.uuid().nullable().catch(null),
  month: monthSchema.nullable().catch(null),
  view: viewSchema,
});

export function useSplitSpending(params: unknown) {
  useSensitiveScreen();
  const [initial] = useState(() => paramsSchema.parse(params));
  const [view, setView] = useState(initial.view);
  const [requestedGroup, selectGroup] = useState(initial.group);
  const [month, selectMonth] = useState<MonthKey | null>(initial.month);
  const [requestedCurrency, selectCurrency] = useState<Currency | null>(null);
  const spending = useSpending();
  const balances = useBalances();

  const groups = balances.data?.groups;
  // A group the user has left, or that was deleted, falls back to all of them.
  const groupId = requestedGroup && groups?.has(requestedGroup) ? requestedGroup : null;
  const all = spending.data ?? [];
  const scoped = inGroup(all, groupId);
  const currencies = currenciesIn(scoped);
  const currency = currencies.find((code) => code === requestedCurrency) ?? currencies[0] ?? "INR";
  const everyMonth = filterSpending(all, { groupId, month: null, currency });
  const rows = month ? everyMonth.filter((row) => row.month === month) : everyMonth;
  const categories = shareByCategory(rows);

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
    retry: () => {
      void spending.refetch();
      void balances.refetch();
    },
    isEmpty: scoped.length === 0,
    view,
    setView,
    groups: Array.from(groups ?? [], ([id, [row]]) => ({ id, label: row?.ledger.name ?? "" })),
    groupId,
    selectGroup,
    months: Array.from(new Set(scoped.map((row) => row.month))).reverse(),
    month,
    selectMonth,
    currencies,
    currency,
    selectCurrency,
    totals: sumSpending(rows),
    previousShare: month
      ? sumSpending(everyMonth.filter((row) => row.month === shiftMonth(month, -1))).share
      : null,
    trend: shareTrend(everyMonth, month),
    categories,
    categoryShares: sharesOf(categories),
    balance: balances.data ? balanceIn(balances.data, groupId, currency) : null,
    openSearch,
  };
}
export type SplitSpendingState = ReturnType<typeof useSplitSpending>;
