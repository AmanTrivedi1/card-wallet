import { z } from "zod";
import { supabase } from "@/lib/supabase";
import { request } from "@/features/split/shared/request";
import type { Currency } from "@/features/split/shared/currencies";
import { toRejection, type Rejection } from "@/features/split/shared/rejection";
import {
  expense,
  historyEvent,
  refund,
  settings,
} from "@/features/split/expenses/expenses.schemas";
import type {
  ExpenseDraft,
  Method,
  RefundDraft,
  Share,
} from "@/features/split/expenses/expenses.types";

export type DefaultDraft = {
  type: "default";
  ledgerId: string;
  revision: number;
  method: Method;
  totalPaise: number;
  currency: Currency;
  shares: Share[];
  source?: never;
  repeat?: never;
};
export type Entry = ExpenseDraft | DefaultDraft;

export async function fetchSettings(ledgerId: string, signal: AbortSignal) {
  const { data, error } = await request(signal, (s) =>
    supabase
      .from("split_ledgers")
      .select("revision,kind,default_split,split_expenses(currency)")
      .eq("id", ledgerId)
      .is("archived_at", null)
      .is("split_expenses.deleted_at", null)
      .order("created_at", { referencedTable: "split_expenses", ascending: false })
      .limit(1, { referencedTable: "split_expenses" })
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
        "id,ledger_id,title,category,note,currency,occurred_on,total_minor,method,type,revision,deleted_at,original_expense_id,split_recurring(frequency,next_on),split_expense_payers(id,member_id,amount_minor),split_expense_shares(id,member_id,amount_minor,allocation_input),split_ledgers(name,kind,archived_at)",
      )
      .eq("id", id)
      .abortSignal(s)
      .maybeSingle(),
  );
  if (error) throw new Error("Expense unavailable");
  return expense.nullable().parse(data);
}

export async function fetchRefunds(expenseId: string, signal: AbortSignal) {
  const { data, error } = await request(signal, (s) =>
    supabase
      .from("split_expenses")
      .select("id,total_minor,occurred_on,split_expense_shares(id,member_id,amount_minor)")
      .eq("original_expense_id", expenseId)
      .is("deleted_at", null)
      .order("created_at")
      .abortSignal(s),
  );
  if (error) throw new Error("Refunds unavailable");
  return refund.array().parse(data);
}

export async function fetchExpenseHistory(
  expenseId: string,
  before: number | null,
  limit: number,
  signal: AbortSignal,
) {
  const query = supabase
    .from("split_activity")
    .select("id,actor_id,actor_alias,event_type,revision,created_at,changes")
    .eq("expense_id", expenseId)
    .in("event_type", historyEvent.shape.event_type.options)
    .order("revision", { ascending: false })
    .limit(limit);
  if (before) query.lt("revision", before);
  const { data, error } = await request(signal, (s) => query.abortSignal(s));
  if (error) throw new Error("Expense history unavailable");
  return historyEvent.array().parse(data);
}

/**
 * `outdated` means the expense itself changed. `locked` means a related entry blocks it.
 * `duplicate` means the card purchase is already shared.
 * `superseded` means a newer bill of the same series carries the repeat.
 */
export type ExpenseRejection = Rejection | "outdated" | "locked" | "duplicate" | "superseded";
export type SaveResult = { ok: true; id: string } | { ok: false; error: ExpenseRejection };

function toExpenseRejection(code: string | undefined): ExpenseRejection | null {
  if (code === "PT412") return "outdated";
  if (code === "PT422") return "duplicate";
  if (code === "PT423") return "locked";
  if (code === "PT425") return "superseded";
  return toRejection(code);
}

/** Turn a database refusal into a reason. Anything else leaves the outcome unknown. */
export function refuse(code: string | undefined): SaveResult {
  const error = toExpenseRejection(code);
  if (!error) throw new Error("Save not confirmed");
  return { ok: false, error };
}

export async function saveExpense(
  userId: string,
  requestId: string,
  entry: Entry,
  signal: AbortSignal,
): Promise<SaveResult> {
  const { ledgerId, revision, source, repeat, ...payload } = entry;
  const values = {
    p_user: userId,
    p_request: requestId,
    p_ledger: ledgerId,
    p_revision: revision,
    p_data: payload,
  };
  const { data, error } = await request(signal, (s) => {
    if (source)
      return supabase.rpc("save_split_purchase", { ...values, p_source: source }).abortSignal(s);
    if (repeat !== undefined)
      return supabase.rpc("save_split_bill", { ...values, p_repeat: repeat }).abortSignal(s);
    return supabase.rpc("save_split_expense", values).abortSignal(s);
  });
  if (error) return refuse(error.code);
  return { ok: true, id: z.uuid().parse(data) };
}

export async function recordRefund(
  userId: string,
  requestId: string,
  draft: RefundDraft,
  signal: AbortSignal,
): Promise<SaveResult> {
  const { data, error } = await request(signal, (s) =>
    supabase
      .rpc("record_split_refund", {
        p_user: userId,
        p_request: requestId,
        p_expense: draft.expenseId,
        p_receiver: draft.receiverId,
        p_date: draft.date,
        p_shares: draft.shares,
      })
      .abortSignal(s),
  );
  if (error) return refuse(error.code);
  return { ok: true, id: z.uuid().parse(data) };
}

export type DeletionChange = { expenseId: string; revision: number; deleted: boolean };

export async function setExpenseDeleted(
  userId: string,
  _requestId: string,
  { expenseId, revision, deleted }: DeletionChange,
  signal: AbortSignal,
): Promise<SaveResult> {
  const { error } = await request(signal, (s) =>
    supabase
      .rpc("set_split_expense_deleted", {
        p_user: userId,
        p_expense: expenseId,
        p_revision: revision,
        p_deleted: deleted,
      })
      .abortSignal(s),
  );
  if (error) return refuse(error.code);
  return { ok: true, id: expenseId };
}
