import { comment, type CommentCursor } from "@/features/split/expenses/expenses.schemas";
import { request } from "@/features/split/shared/request";
import { supabase } from "@/lib/supabase";
import { refuse, type SaveResult } from "./expenses.service";

export async function fetchComments(
  expenseId: string,
  before: CommentCursor | null,
  limit: number,
  signal: AbortSignal,
) {
  const query = supabase
    .from("split_comments")
    .select("id,author_id,author_alias,body,created_at")
    .eq("expense_id", expenseId)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(limit);
  if (before)
    query.or(
      `created_at.lt."${before.created_at}",and(created_at.eq."${before.created_at}",id.lt.${before.id})`,
    );
  const { data, error } = await request(signal, (s) => query.abortSignal(s));
  if (error) throw new Error("Comments unavailable");
  return comment.array().parse(data);
}

export type CommentDraft = { expenseId: string; body: string };

export async function addComment(
  userId: string,
  requestId: string,
  { expenseId, body }: CommentDraft,
  signal: AbortSignal,
): Promise<SaveResult> {
  const { error } = await request(signal, (s) =>
    supabase
      .rpc("add_split_comment", {
        p_user: userId,
        p_request: requestId,
        p_expense: expenseId,
        p_body: body,
      })
      .abortSignal(s),
  );
  if (error) return refuse(error.code);
  return { ok: true, id: expenseId };
}

export async function deleteComment(userId: string, commentId: string, signal: AbortSignal) {
  const { error } = await request(signal, (s) =>
    supabase.rpc("delete_split_comment", { p_user: userId, p_comment: commentId }).abortSignal(s),
  );
  if (error) throw new Error("Comment not deleted");
}
