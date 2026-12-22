import { commentFormSchema } from "@/features/split/expenses/expenses.schemas";
import {
  addComment,
  deleteComment,
  fetchComments,
} from "@/features/split/expenses/services/comments.service";
import { supabase } from "@/lib/supabase";

jest.mock("@/lib/supabase", () => ({ supabase: { rpc: jest.fn(), from: jest.fn() } }));
const signal = new AbortController().signal;
const id = "10000000-0000-4000-8000-000000000001";
const draft = { expenseId: id, body: "Thanks" };
function respond(error: unknown = null) {
  (supabase.rpc as jest.Mock).mockReturnValueOnce({ abortSignal: async () => ({ error }) });
}

it("continues earlier comments after both the time and the ID", async () => {
  const query: Record<string, jest.Mock> = { abortSignal: jest.fn(async () => ({ data: [] })) };
  for (const name of ["select", "eq", "order", "limit", "or"]) query[name] = jest.fn(() => query);
  (supabase.from as jest.Mock).mockReturnValue(query);
  await fetchComments(id, null, 30, signal);
  expect(query.or).not.toHaveBeenCalled();
  await fetchComments(id, { id, created_at: "2026-12-23T10:00:00+00:00" }, 30, signal);
  expect(query.or).toHaveBeenCalledWith(
    `created_at.lt."2026-12-23T10:00:00+00:00",and(created_at.eq."2026-12-23T10:00:00+00:00",id.lt.${id})`,
  );
});

it("reuses the request ID it is given and reports a deleted expense", async () => {
  respond();
  await expect(addComment("me", "request", draft, signal)).resolves.toEqual({ ok: true, id });
  expect(supabase.rpc).toHaveBeenLastCalledWith("add_split_comment", {
    p_user: "me",
    p_request: "request",
    p_expense: id,
    p_body: "Thanks",
  });
  respond({ code: "PT412" });
  await expect(addComment("me", "request", draft, signal)).resolves.toEqual({
    ok: false,
    error: "outdated",
  });
});

it("fails a deletion that was not confirmed", async () => {
  respond({ code: "42501", message: "sensitive" });
  await expect(deleteComment("me", id, signal)).rejects.toThrow("Comment not deleted");
});

it("trims a comment and rejects empty or long text", () => {
  expect(commentFormSchema.parse({ body: "  Hi " }).body).toBe("Hi");
  expect(commentFormSchema.safeParse({ body: "   " }).success).toBe(false);
  expect(commentFormSchema.safeParse({ body: "x".repeat(501) }).success).toBe(false);
});
