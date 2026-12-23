import { skipToken, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { BALANCE_MESSAGES } from "@/features/split/balances/balances.messages";
import type { HistoryCursor, Ledger } from "@/features/split/balances/balances.schemas";
import {
  fetchBalances,
  fetchFriendHistory,
  setSimplification,
} from "@/features/split/balances/services/balances.service";
import { isMemberSettled } from "@/features/split/balances/utils/balances";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import type { Rejection } from "@/features/split/shared/rejection";
import { useSplitAction } from "@/features/split/shared/use-split-action";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { isOutdated } from "@/lib/query-client";

export function useBalances() {
  const userId = useSplitUser()?.id;
  return useQuery({
    queryKey: ["split", userId, "balances"],
    queryFn: userId ? ({ signal }) => fetchBalances(userId, signal) : skipToken,
  });
}

export function useSettledStatus(groupId: string, memberId?: string) {
  const query = useBalances();
  const rows = isOutdated(query) ? undefined : query.data?.groups.get(groupId);
  const retry = () => void query.refetch();
  if (!rows) return { status: query.isFetching ? "loading" : "unavailable", retry } as const;

  const memberIds = memberId
    ? [memberId]
    : rows.flatMap(({ ledger }) => ledger.members.map(({ id }) => id));
  const isSettled = memberIds.every((id) => isMemberSettled(rows, id));
  return { status: isSettled ? "settled" : "open", retry } as const;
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

const SIMPLIFY_REJECTIONS: Record<Rejection, string> = {
  changed: GROUP_MESSAGES.conflict,
  departed: BALANCE_MESSAGES.departed,
  unavailable: GROUP_MESSAGES.unavailable,
  invalid: GROUP_MESSAGES.saveError,
};

export function useSimplifyDebts(ledger: Ledger) {
  const { refetch } = useBalances();
  const { run, busy, failed } = useSplitAction(refetch);
  const [rejection, setRejection] = useState<Rejection | null>(null);

  async function toggle() {
    const result = await run((userId, signal) =>
      setSimplification(userId, signal, ledger, !ledger.simplify_debts),
    );
    if (!result) return false;
    if (!result.ok) setRejection(result.error);
    return result.ok;
  }

  return {
    toggle,
    busy,
    isRefused: rejection !== null,
    error: failed ? GROUP_MESSAGES.saveError : rejection && SIMPLIFY_REJECTIONS[rejection],
  };
}
