import { skipToken, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import type { HistoryCursor } from "@/features/split/balances/balances.schemas";
import {
  fetchBalances,
  fetchFriendHistory,
} from "@/features/split/balances/services/balances.service";
import { useSplitUser } from "@/features/split/shared/use-split-user";

export function useBalances() {
  const userId = useSplitUser()?.id;
  return useQuery({
    queryKey: ["split", userId, "balances"],
    queryFn: userId ? ({ signal }) => fetchBalances(userId, signal) : skipToken,
    staleTime: 0,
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
    staleTime: 0,
  });
}
