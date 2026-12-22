import { skipToken, useInfiniteQuery } from "@tanstack/react-query";
import type { CommentCursor } from "@/features/split/expenses/expenses.schemas";
import { fetchComments } from "@/features/split/expenses/services/comments.service";
import { useSplitUser } from "@/features/split/shared/use-split-user";

const PAGE_SIZE = 30;

export function useComments(expenseId: string) {
  const user = useSplitUser();
  return useInfiniteQuery({
    queryKey: ["split", user?.id, "comments", expenseId],
    initialPageParam: null as CommentCursor | null,
    staleTime: 0,
    queryFn: user
      ? ({ pageParam, signal }) => fetchComments(expenseId, pageParam, PAGE_SIZE, signal)
      : skipToken,
    getNextPageParam: (page) => (page.length === PAGE_SIZE ? page.at(-1) : undefined),
  });
}
