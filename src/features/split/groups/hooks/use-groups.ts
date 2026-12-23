import { skipToken, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import type { LedgerCursor } from "@/features/split/groups/groups.schemas";
import {
  fetchActivity,
  fetchGroupExpenses,
  fetchGroup,
  fetchGroups,
} from "@/features/split/groups/services/groups.service";
import { useSplitUser } from "@/features/split/shared/use-split-user";

export function splitGroupsKey(userId: string | null) {
  return ["split", userId, "groups"] as const;
}

const PAGE_SIZE = 30;

export function useGroupExpenses(groupId: string) {
  const userId = useSplitUser()?.id ?? null;
  return useInfiniteQuery({
    queryKey: [...splitGroupsKey(userId), "expenses", groupId],
    initialPageParam: null as LedgerCursor | null,
    queryFn: userId
      ? ({ pageParam, signal }) => fetchGroupExpenses(groupId, pageParam, PAGE_SIZE, signal)
      : skipToken,
    getNextPageParam: (page) => (page.length === PAGE_SIZE ? page.at(-1) : undefined),
    staleTime: 0,
  });
}

export function useGroupActivity(groupId?: string, enabled = true) {
  const userId = useSplitUser()?.id ?? null;
  return useInfiniteQuery({
    queryKey: [...splitGroupsKey(userId), "activity", groupId ?? "recent"],
    initialPageParam: null as number | null,
    queryFn:
      userId && enabled
        ? ({ pageParam, signal }) => fetchActivity(userId, groupId, pageParam, PAGE_SIZE, signal)
        : skipToken,
    getNextPageParam: (page) =>
      groupId && page.length === PAGE_SIZE ? page.at(-1)?.revision : undefined,
    staleTime: 0,
  });
}

export function useGroups(isDeleted = false) {
  const userId = useSplitUser()?.id ?? null;
  return useInfiniteQuery({
    queryKey: [...splitGroupsKey(userId), isDeleted ? "past" : "current"],
    initialPageParam: null as string | null,
    queryFn: userId
      ? ({ pageParam, signal }) => fetchGroups(userId, isDeleted, pageParam, PAGE_SIZE, signal)
      : skipToken,
    getNextPageParam: (page) => (page.length === PAGE_SIZE ? page.at(-1)?.id : undefined),
    retry: 1,
  });
}

export function useGroup(groupId: string) {
  const userId = useSplitUser()?.id ?? null;
  return useQuery({
    queryKey: [...splitGroupsKey(userId), groupId],
    staleTime: 0,
    queryFn: userId ? ({ signal }) => fetchGroup(userId, groupId, signal) : skipToken,
    retry: 1,
  });
}
