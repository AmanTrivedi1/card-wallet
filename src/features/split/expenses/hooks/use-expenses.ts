import { skipToken, useQuery } from "@tanstack/react-query";
import { fetchExpense, fetchSettings } from "@/features/split/expenses/services/expenses.service";
import { useSplitUser } from "@/features/split/shared/use-split-user";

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
