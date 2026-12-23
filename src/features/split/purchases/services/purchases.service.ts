import { supabase } from "@/lib/supabase";
import { request } from "@/features/split/shared/request";
import { sharedPurchase } from "@/features/split/purchases/purchases.schemas";

export async function fetchSharedPurchases(userId: string, signal: AbortSignal) {
  const { data, error } = await request(signal, (s) =>
    supabase.rpc("split_shared_purchases", { p_user: userId }).abortSignal(s),
  );
  if (error) throw new Error("Shared purchases unavailable");
  return sharedPurchase.array().parse(data);
}
