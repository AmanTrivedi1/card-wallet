import { z } from "zod";
import { supabase } from "@/lib/supabase";
import { request } from "@/features/split/shared/request";

const pushSettingsSchema = z.object({
  expenses: z.boolean(),
  comments: z.boolean(),
  payments: z.boolean(),
});

export type PushSettings = z.infer<typeof pushSettingsSchema>;

const EVERYTHING_ON: PushSettings = { expenses: true, comments: true, payments: true };

export async function fetchPushSettings(userId: string, signal: AbortSignal) {
  const { data, error } = await request(signal, (s) =>
    supabase
      .from("push_settings")
      .select("expenses,comments,payments")
      .eq("user_id", userId)
      .abortSignal(s)
      .maybeSingle(),
  );
  if (error) throw new Error("Notification choices unavailable");
  return data ? pushSettingsSchema.parse(data) : EVERYTHING_ON;
}

export async function savePushSettings(userId: string, settings: PushSettings) {
  const { error } = await supabase.from("push_settings").upsert({ user_id: userId, ...settings });
  if (error) throw new Error("Notification choices not saved");
}

export async function fetchIsGroupMuted(userId: string, groupId: string, signal: AbortSignal) {
  const { data, error } = await request(signal, (s) =>
    supabase
      .from("split_muted_groups")
      .select("ledger_id")
      .eq("user_id", userId)
      .eq("ledger_id", groupId)
      .abortSignal(s)
      .maybeSingle(),
  );
  if (error) throw new Error("Mute setting unavailable");
  return data !== null;
}

export async function setGroupMuted(userId: string, groupId: string, isMuted: boolean) {
  const row = { user_id: userId, ledger_id: groupId };
  const { error } = isMuted
    ? await supabase.from("split_muted_groups").upsert(row, { ignoreDuplicates: true })
    : await supabase.from("split_muted_groups").delete().match(row);
  if (error) throw new Error("Mute setting not saved");
}
