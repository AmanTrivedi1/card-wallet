import { request } from "@/features/split/shared/request";
import { spendingRow } from "@/features/split/spending/spending.schemas";
import { supabase } from "@/lib/supabase";

export async function fetchSpending(userId: string, signal: AbortSignal) {
  const { data, error } = await request(signal, (s) =>
    supabase.rpc("split_spending", { p_user: userId }).abortSignal(s),
  );
  if (error) throw new Error("Shared spending unavailable");
  return spendingRow.array().parse(data);
}
