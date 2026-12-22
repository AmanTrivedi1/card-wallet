import { type RecurringBill, recurringBill } from "@/features/split/recurring/recurring.schemas";
import { request } from "@/features/split/shared/request";
import { supabase } from "@/lib/supabase";

export async function fetchRecurringBills(
  userId: string,
  signal: AbortSignal,
): Promise<RecurringBill[]> {
  const { data, error } = await request(signal, (s) =>
    supabase
      .from("split_recurring")
      .select(
        "expense_id,frequency,anchor_on,next_on,split_expenses(title,total_minor,currency,category,split_expense_payers(member_id),split_expense_shares(member_id)),split_ledgers!inner(name,kind)",
      )
      .is("split_ledgers.archived_at", null)
      .order("next_on")
      .order("expense_id")
      .abortSignal(s),
  );
  if (error) throw new Error("Recurring bills unavailable");
  return recurringBill
    .array()
    .parse(data)
    .map((bill) => {
      const { split_expense_payers: payers, split_expense_shares: shares } = bill.split_expenses;
      return { ...bill, isMine: [...payers, ...shares].some((item) => item.member_id === userId) };
    });
}
