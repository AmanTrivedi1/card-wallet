import { supabase } from "@/lib/supabase";
import { request } from "@/features/split/shared/request";

export async function registerPushDevice(userId: string, token: string, signal: AbortSignal) {
  const { error } = await request(signal, (s) =>
    supabase.rpc("register_push_device", { p_user: userId, p_token: token }).abortSignal(s),
  );
  if (error) throw new Error("Phone registration unavailable");
}
