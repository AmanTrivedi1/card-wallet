import { checkHealth } from "@/features/admin/utils/health";
import { HEALTH_MESSAGES } from "@/features/admin/admin.messages";
import { skipToken, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useUnlockedUserId } from "@/features/vault/hooks/use-unlocked-user-id";
import type { HistoryCursor, PeopleCursor, PeopleFilter } from "@/features/admin/admin.schemas";
import {
  fetchHealth,
  fetchHistory,
  fetchIsAdmin,
  fetchPeople,
  fetchPerson,
  fetchSummary,
  HISTORY_PAGE_SIZE,
  PEOPLE_PAGE_SIZE,
} from "@/features/admin/services/admin.service";

export function useIsAdmin() {
  const userId = useUnlockedUserId();
  const { data } = useQuery({
    queryKey: ["admin", userId, "access"],
    queryFn: userId ? ({ signal }) => fetchIsAdmin(signal) : skipToken,
  });
  return data === true;
}

export function useAdminSummary() {
  const userId = useUnlockedUserId();
  return useQuery({
    queryKey: ["admin", userId, "summary"],
    queryFn: userId ? ({ signal }) => fetchSummary(userId, signal) : skipToken,
  });
}

export function usePeople(search: string, filter: PeopleFilter) {
  const userId = useUnlockedUserId();
  return useInfiniteQuery({
    queryKey: ["admin", userId, "people", search, filter],
    initialPageParam: null as PeopleCursor | null,
    queryFn: userId
      ? ({ pageParam, signal }) => fetchPeople(userId, search, filter, pageParam, signal)
      : skipToken,
    getNextPageParam: (page) => (page.length === PEOPLE_PAGE_SIZE ? page.at(-1) : undefined),
  });
}

export function usePerson(personId: string | null) {
  const userId = useUnlockedUserId();
  return useQuery({
    queryKey: ["admin", userId, "person", personId],
    queryFn: userId && personId ? ({ signal }) => fetchPerson(userId, personId, signal) : skipToken,
  });
}

export function useAdminHistory() {
  const userId = useUnlockedUserId();
  return useInfiniteQuery({
    queryKey: ["admin", userId, "history"],
    initialPageParam: null as HistoryCursor | null,
    queryFn: userId
      ? ({ pageParam, signal }) => fetchHistory(userId, pageParam, signal)
      : skipToken,
    getNextPageParam: (page) => (page.length === HISTORY_PAGE_SIZE ? page.at(-1) : undefined),
  });
}

const ROW_TONES = {
  checking: "muted",
  fine: "success",
  problem: "warning",
  unreachable: "warning",
} as const;

export function useAppHealth() {
  const userId = useUnlockedUserId();
  const { data, isError, dataUpdatedAt, isFetching, refetch } = useQuery({
    queryKey: ["admin", userId, "health"],
    queryFn: userId ? ({ signal }) => fetchHealth(userId, signal) : skipToken,
  });
  const checks = data ? checkHealth(data, dataUpdatedAt) : [];
  const problems = checks.filter((check) => !check.isFine).length;
  const status = isError ? "unreachable" : !data ? "checking" : problems ? "problem" : "fine";
  const { rowStatus } = HEALTH_MESSAGES;
  return {
    status,
    checks,
    problems,
    checkedAt: dataUpdatedAt,
    isChecking: isFetching,
    refetch,
    rowStatus: status === "problem" ? rowStatus.problem(problems) : rowStatus[status],
    rowTone: ROW_TONES[status],
  } as const;
}
