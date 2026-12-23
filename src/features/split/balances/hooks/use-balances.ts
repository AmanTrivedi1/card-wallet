import { skipToken, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { HistoryCursor, Ledger } from "@/features/split/balances/balances.schemas";
import {
  fetchBalances,
  fetchFriendHistory,
  setSimplification,
} from "@/features/split/balances/services/balances.service";
import { useSplitAction } from "@/features/split/shared/use-split-action";
import { useSplitUser } from "@/features/split/shared/use-split-user";

export function useBalances() {
  const userId = useSplitUser()?.id;
  return useQuery({
    queryKey: ["split", userId, "balances"],
    queryFn: userId ? ({ signal }) => fetchBalances(userId, signal) : skipToken,
  });
}

const PAGE_SIZE = 30;
export function useFriendHistory(friendId: string) {
  const userId = useSplitUser()?.id;
  return useInfiniteQuery({
    queryKey: ["split", userId, "friend-history", friendId],
    initialPageParam: null as HistoryCursor | null,
    queryFn: userId
      ? ({ pageParam, signal }) => fetchFriendHistory(userId, friendId, pageParam, signal)
      : skipToken,
    getNextPageParam: (page) => (page.length === PAGE_SIZE ? page.at(-1) : undefined),
  });
}

export function useSimplifyDebts(ledger: Ledger) {
  const { refetch } = useBalances();
  const { run, busy, failed } = useSplitAction(refetch);
  const [refusal, setRefusal] = useState<"conflict" | "departed" | null>(null);

  async function toggle() {
    const result = await run((userId, signal) =>
      setSimplification(userId, signal, ledger, !ledger.simplify_debts),
    );
    if (result && result !== "saved") setRefusal(result);
    return result === "saved";
  }

  return { toggle, busy, failed, refusal };
}
