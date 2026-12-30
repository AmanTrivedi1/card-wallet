import { supabase } from "@/lib/supabase";
import { request } from "@/features/split/shared/request";
import type { LedgerCursor } from "@/features/split/groups/groups.schemas";
import { LEDGER_EXPENSE_FIELDS, olderThan } from "@/features/split/shared/expense-query";
import { DIRECT, foundExpense, type SearchFilters } from "@/features/split/search/search.schemas";
import { containsText, lastDayOf, minimumFilter } from "@/features/split/search/utils/search-query";

const FIELDS =
  LEDGER_EXPENSE_FIELDS +
  ",payer:split_expense_payers!inner(member_id),split_ledgers!inner(name,kind)";

/** Row Level Security limits the search to ledgers the user is still in. */
export async function searchExpenses(
  text: string,
  filters: SearchFilters,
  before: LedgerCursor | null,
  limit: number,
  signal: AbortSignal,
) {
  const { month, category, group, currency, payer, minimum } = filters;
  const query = supabase
    .from("split_expenses")
    .select(FIELDS)
    .is("deleted_at", null)
    .is("split_ledgers.archived_at", null)
    .order("occurred_on", { ascending: false })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(limit);
  if (text) query.ilike("title", containsText(text));
  if (month) query.gte("occurred_on", month + "-01").lte("occurred_on", lastDayOf(month));
  if (category) query.eq("category", category);
  if (group === DIRECT) query.eq("split_ledgers.kind", DIRECT);
  else if (group) query.eq("ledger_id", group);
  if (currency) query.eq("currency", currency);
  if (payer) query.eq("payer.member_id", payer);
  if (minimum) query.or(minimumFilter(minimum));
  if (before) query.or(olderThan(before));
  const { data, error } = await request(signal, (s) => query.abortSignal(s));
  if (error) throw new Error("Search unavailable");
  return foundExpense.array().parse(data);
}
