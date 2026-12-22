import { skipToken, useInfiniteQuery } from "@tanstack/react-query";
import type { LedgerCursor } from "@/features/split/groups/groups.schemas";
import type { SearchFilters } from "@/features/split/search/search.schemas";
import { searchExpenses } from "@/features/split/search/services/search.service";
import { useSplitUser } from "@/features/split/shared/use-split-user";

const PAGE_SIZE = 30;

export function useExpenseSearch(text: string, filters: SearchFilters) {
  const userId = useSplitUser()?.id;
  return useInfiniteQuery({
    queryKey: ["split", userId, "search", text, filters],
    initialPageParam: null as LedgerCursor | null,
    staleTime: 0,
    queryFn: userId
      ? ({ pageParam, signal }) => searchExpenses(text, filters, pageParam, PAGE_SIZE, signal)
      : skipToken,
    getNextPageParam: (page) => (page.length === PAGE_SIZE ? page.at(-1) : undefined),
  });
}
