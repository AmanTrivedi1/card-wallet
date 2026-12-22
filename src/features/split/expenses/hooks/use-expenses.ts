import { skipToken, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import {
  fetchExpense,
  fetchExpenseHistory,
  fetchRefunds,
  fetchSettings,
} from "@/features/split/expenses/services/expenses.service";
import { useSplitUser } from "@/features/split/shared/use-split-user";

const PAGE_SIZE = 30;

export function useLedgerSettings(ledgerId: string) {
  const user = useSplitUser();
  return useQuery({
    queryKey: ["split", user?.id, "settings", ledgerId],
    staleTime: 0,
    queryFn: user ? ({ signal }) => fetchSettings(ledgerId, signal) : skipToken,
  });
}
export function useExpense(id: string) {
  const user = useSplitUser();
  return useQuery({
    queryKey: ["split", user?.id, "expense", id],
    staleTime: 0,
    queryFn: user ? ({ signal }) => fetchExpense(id, signal) : skipToken,
  });
}

export function useRefunds(expenseId?: string) {
  const user = useSplitUser();
  return useQuery({
    queryKey: ["split", user?.id, "refunds", expenseId],
    staleTime: 0,
    queryFn: user && expenseId ? ({ signal }) => fetchRefunds(expenseId, signal) : skipToken,
  });
}

export function useExpenseHistory(expenseId: string) {
  const user = useSplitUser();
  return useInfiniteQuery({
    queryKey: ["split", user?.id, "expense-history", expenseId],
    initialPageParam: null as number | null,
    staleTime: 0,
    queryFn: user
      ? ({ pageParam, signal }) => fetchExpenseHistory(expenseId, pageParam, PAGE_SIZE, signal)
      : skipToken,
    getNextPageParam: (page) => (page.length === PAGE_SIZE ? page.at(-1)?.revision : undefined),
  });
}
