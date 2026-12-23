import { supabase } from "@/lib/supabase";
import { request } from "@/features/split/shared/request";
import { buildBalances } from "@/features/split/balances/utils/balances";
import { toRejection, type Rejection } from "@/features/split/shared/rejection";
import {
  balancesSchema,
  historySchema,
  type HistoryCursor,
  type Ledger,
} from "@/features/split/balances/balances.schemas";

export async function fetchBalances(userId: string, signal: AbortSignal) {
  const { data, error } = await request(signal, (s) =>
    supabase.rpc("split_balances", { p_user: userId }).abortSignal(s),
  );
  if (error) throw new Error("Balances unavailable");
  return buildBalances(balancesSchema.parse(data), userId);
}

export async function fetchFriendHistory(
  userId: string,
  friendId: string,
  cursor: HistoryCursor | null,
  signal: AbortSignal,
) {
  const { data, error } = await request(signal, (s) =>
    supabase
      .rpc("split_friend_history", {
        p_user: userId,
        p_friend: friendId,
        p_date: cursor?.occurred_on ?? null,
        p_id: cursor?.id ?? null,
      })
      .abortSignal(s),
  );
  if (error?.code === "42501") return [];
  if (error) throw new Error("History unavailable");
  return historySchema.parse(data);
}

export type SimplifyResult = { ok: true } | { ok: false; error: Rejection };

export async function setSimplification(
  userId: string,
  signal: AbortSignal,
  ledger: Ledger,
  enabled: boolean,
): Promise<SimplifyResult> {
  const { error } = await request(signal, (s) =>
    supabase
      .rpc("set_split_simplification", {
        p_user: userId,
        p_group: ledger.id,
        p_revision: ledger.revision,
        p_enabled: enabled,
      })
      .abortSignal(s),
  );
  if (!error) return { ok: true };
  const rejection = toRejection(error.code);
  if (!rejection) throw new Error("Save failed");
  return { ok: false, error: rejection };
}
