import { skipToken, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import {
  fetchExpense,
  fetchExpenseHistory,
  fetchRefunds,
  fetchSettings,
  recordRefund,
  saveExpense,
  setExpenseDeleted,
} from "@/features/split/expenses/services/expenses.service";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { useSaveEntry } from "./use-save-entry";

const PAGE_SIZE = 30;

export function useLedgerSettings(ledgerId: string) {
  const user = useSplitUser();
  return useQuery({
    queryKey: ["split", user?.id, "settings", ledgerId],
    queryFn: user ? ({ signal }) => fetchSettings(ledgerId, signal) : skipToken,
  });
}
export function useExpense(id?: string) {
  const user = useSplitUser();
  return useQuery({
    queryKey: ["split", user?.id, "expense", id],
    queryFn: user && id ? ({ signal }) => fetchExpense(id, signal) : skipToken,
  });
}

export function useRefunds(expenseId?: string) {
  const user = useSplitUser();
  return useQuery({
    queryKey: ["split", user?.id, "refunds", expenseId],
    queryFn: user && expenseId ? ({ signal }) => fetchRefunds(expenseId, signal) : skipToken,
  });
}

export function useExpenseHistory(expenseId: string) {
  const user = useSplitUser();
  return useInfiniteQuery({
    queryKey: ["split", user?.id, "expense-history", expenseId],
    initialPageParam: null as number | null,
    queryFn: user
      ? ({ pageParam, signal }) => fetchExpenseHistory(expenseId, pageParam, PAGE_SIZE, signal)
      : skipToken,
    getNextPageParam: (page) => (page.length === PAGE_SIZE ? page.at(-1)?.revision : undefined),
  });
}

export function useSaveExpense(originalId?: string) {
  const { refetch } = useExpense(originalId);
  return useSaveEntry(saveExpense, originalId ? refetch : undefined);
}

export function useSetExpenseDeleted(expenseId: string) {
  const { refetch } = useExpense(expenseId);
  return useSaveEntry(setExpenseDeleted, refetch);
}

export function useRecordRefund(expenseId: string) {
  const { refetch } = useRefunds(expenseId);
  return useSaveEntry(recordRefund, refetch);
}
