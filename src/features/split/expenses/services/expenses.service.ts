import { z } from "zod";
import { expense, settings } from "@/features/split/expenses/expenses.schemas";
import type { ExpenseDraft, Share, Method } from "@/features/split/expenses/expenses.types";
import { request } from "@/features/split/shared/request";
import { supabase } from "@/lib/supabase";

export type DefaultDraft = {
  type: "default";
  ledgerId: string;
  revision: number;
  method: Method;
  totalPaise: number;
  currency: "INR";
  shares: Share[];
};
export type Entry = ExpenseDraft | DefaultDraft;

export async function fetchSettings(ledgerId: string, signal: AbortSignal) {
  const { data, error } = await request(signal, (s) =>
    supabase
      .from("split_ledgers")
      .select("revision,kind,creator_id,default_split")
      .eq("id", ledgerId)
      .is("archived_at", null)
      .abortSignal(s)
      .maybeSingle(),
  );
  if (error) throw new Error("Ledger unavailable");
  return settings.nullable().parse(data);
}
export async function fetchExpense(id: string, signal: AbortSignal) {
  const { data, error } = await request(signal, (s) =>
    supabase
      .from("split_expenses")
      .select(
        "id,ledger_id,title,category,note,currency,occurred_on,total_minor,method,type,split_expense_payers(id,member_id,amount_minor),split_expense_shares(id,member_id,amount_minor)",
      )
      .eq("id", id)
      .abortSignal(s)
      .maybeSingle(),
  );
  if (error) throw new Error("Expense unavailable");
  return expense.nullable().parse(data);
}
type Result =
  | { id: string; error?: never }
  | { error: "conflict" | "invalid" | "unavailable" | "saveError"; id?: never };
export async function saveExpense(
  userId: string,
  requestId: string,
  entry: Entry,
  signal: AbortSignal,
): Promise<Result> {
  const { ledgerId, revision, ...payload } = entry;
  const { data, error } = await request(signal, (s) =>
    supabase
      .rpc("save_split_expense", {
        p_user: userId,
        p_request: requestId,
        p_ledger: ledgerId,
        p_revision: revision,
        p_data: payload,
      })
      .abortSignal(s),
  );
  if (error) {
    if (error.code === "PT409" || error.code === "23505") return { error: "conflict" };
    if (error.code === "42501") return { error: "unavailable" };
    if (error.code?.startsWith("22") || error.code?.startsWith("23")) return { error: "invalid" };
    return { error: "saveError" };
  }
  return { id: z.uuid().parse(data) };
}
