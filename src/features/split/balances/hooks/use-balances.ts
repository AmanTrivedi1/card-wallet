import { useState } from "react";
import { isOutdated } from "@/lib/query-client";
import type { Rejection } from "@/features/split/shared/rejection";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { useSplitAction } from "@/features/split/shared/use-split-action";
import { memberNames } from "@/features/split/balances/utils/format-balance";
import { skipToken, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { BALANCE_MESSAGES } from "@/features/split/balances/balances.messages";
import { simplifyDebts } from "@/features/split/balances/utils/simplify-debts";
import type { HistoryCursor } from "@/features/split/balances/balances.schemas";
import {
  fetchBalances,
  fetchFriendHistory,
  setSimplification,
} from "@/features/split/balances/services/balances.service";
import {
  isMemberSettled,
  openRows,
  openTotals,
  suggestedDebts,
  summarize,
  type Breakdown,
} from "@/features/split/balances/utils/balances";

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

export function useFriendRowsInGroup(friendId: string, groupId: string) {
  const rows = useBalances().data?.friends.get(friendId) ?? [];
  return openRows(rows.filter(({ ledger }) => ledger.id === groupId));
}

export function useBalanceSummary(friendId?: string) {
  const { data, isPending, isError, isFetching, refetch } = useBalances();
  const rows = friendId ? data?.friends.get(friendId) : undefined;
  const totals = friendId ? summarize(rows ?? []) : (data?.totals ?? []);
  const [main, ...others] = openTotals(totals);
  return {
    main,
    others,
    canSettle: totals.some((total) => total.hasExpenses),
    isMissing: !!friendId && !!data && !rows,
    hasData: !!data,
    isPending,
    isError,
    isFetching,
    retry: () => void refetch(),
  };
}

export function useGroupBalances(groupId: string) {
  const userId = useSplitUser()?.id;
  const { data, isPending, isError, isFetching, refetch } = useBalances();
  const rows = data?.groups.get(groupId) ?? [];
  const isAvailable = rows.every(({ ledger }) => ledger.available);

  return {
    rows,
    sections: rows.map(({ ledger }) => ({
      ledger,
      names: memberNames(ledger, userId),
      debts: suggestedDebts(ledger),
    })),
    hasExpenses: rows.some(({ ledger }) => ledger.expense_count > 0),
    isAvailable,
    canReview:
      isAvailable && rows.some(({ ledger }) => ledger.debts.length > 0 || ledger.simplify_debts),
    isPending,
    isError,
    isRetrying: isFetching,
    retry: () => void refetch(),
  };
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

export function useSimplifyDebts(rows: Breakdown[]) {
  const userId = useSplitUser()?.id;
  const [{ ledger }] = rows;
  const { refetch } = useBalances();
  const { run, busy, failed } = useSplitAction(refetch);
  const [rejection, setRejection] = useState<Rejection | null>(null);

  const isEnabled = ledger.simplify_debts;
  const previews = rows.map(({ ledger }) => ({
    currency: ledger.currency,
    names: memberNames(ledger, userId),
    original: ledger.debts,
    simpler: simplifyDebts(ledger.debts),
  }));
  const canChange =
    isEnabled || previews.some(({ simpler, original }) => simpler.length < original.length);

  async function toggle() {
    const result = await run((userId, signal) =>
      setSimplification(userId, signal, ledger, !isEnabled),
    );
    if (!result) return false;
    if (!result.ok) setRejection(result.error);
    return result.ok;
  }

  return {
    previews,
    isEnabled,
    canChange,
    isRefused: rejection !== null,
    toggle,
    busy,
    error: failed ? GROUP_MESSAGES.saveError : rejection && SIMPLIFY_REJECTIONS[rejection],
  };
}
