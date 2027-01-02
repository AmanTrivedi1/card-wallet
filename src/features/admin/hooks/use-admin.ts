import { skipToken, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useUnlockedUserId } from "@/features/vault/hooks/use-unlocked-user-id";
import type { PeopleCursor, PeopleFilter } from "@/features/admin/admin.schemas";
import {
  fetchIsAdmin,
  fetchPeople,
  fetchPerson,
  fetchSummary,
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
