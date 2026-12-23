import { useSaveEntry } from "./use-save-entry";
import { skipToken, useInfiniteQuery } from "@tanstack/react-query";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { useSplitAction } from "@/features/split/shared/use-split-action";
import type { CommentCursor } from "@/features/split/expenses/expenses.schemas";
import {
  addComment,
  deleteComment,
  fetchComments,
} from "@/features/split/expenses/services/comments.service";

const PAGE_SIZE = 30;

export function useComments(expenseId: string) {
  const user = useSplitUser();
  return useInfiniteQuery({
    queryKey: ["split", user?.id, "comments", expenseId],
    initialPageParam: null as CommentCursor | null,
    queryFn: user
      ? ({ pageParam, signal }) => fetchComments(expenseId, pageParam, PAGE_SIZE, signal)
      : skipToken,
    getNextPageParam: (page) => (page.length === PAGE_SIZE ? page.at(-1) : undefined),
  });
}

export function useAddComment(expenseId: string) {
  const { refetch } = useComments(expenseId);
  return useSaveEntry(addComment, refetch);
}

/** Takes the list's refetch, so each row does not load the comments again. */
export function useDeleteComment(commentId: string, refetch: () => Promise<unknown>) {
  const { run, busy, failed } = useSplitAction(refetch);
  const remove = () => run((userId, signal) => deleteComment(userId, commentId, signal));
  return { remove, busy, failed };
}
