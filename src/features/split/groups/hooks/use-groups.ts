import { skipToken, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  fetchActivity,
  fetchGroup,
  fetchGroups,
} from "@/features/split/groups/services/groups.service";
import { useVault } from "@/features/vault/hooks/use-vault";

export function splitGroupsKey(userId: string | null) {
  return ["split", userId, "groups"] as const;
}

function useOwnerId() {
  const { user } = useAuth();
  const { status } = useVault();
  return status === "unlocked" && user ? user.id : null;
}

const PAGE_SIZE = 30;

export function useGroupActivity(groupId?: string) {
  const userId = useOwnerId();
  return useInfiniteQuery({
    queryKey: [...splitGroupsKey(userId), "activity", groupId ?? "recent"],
    initialPageParam: null as number | null,
    queryFn: userId
      ? ({ pageParam, signal }) => fetchActivity(userId, groupId, pageParam, PAGE_SIZE, signal)
      : skipToken,
    getNextPageParam: (page) =>
      groupId && page.length === PAGE_SIZE ? page.at(-1)?.revision : undefined,
    retry: 1,
  });
}

export function useGroups() {
  const userId = useOwnerId();
  return useInfiniteQuery({
    queryKey: splitGroupsKey(userId),
    initialPageParam: null as string | null,
    queryFn: userId
      ? ({ pageParam, signal }) => fetchGroups(userId, pageParam, PAGE_SIZE, signal)
      : skipToken,
    getNextPageParam: (page) => (page.length === PAGE_SIZE ? page.at(-1)?.id : undefined),
    retry: 1,
  });
}

export function useGroup(groupId: string) {
  const userId = useOwnerId();
  return useQuery({
    queryKey: [...splitGroupsKey(userId), groupId],
    queryFn: userId ? ({ signal }) => fetchGroup(userId, groupId, signal) : skipToken,
    retry: 1,
  });
}
