import { z } from "zod";
import {
  eventSchema,
  groupRowSchema,
  type Group,
  type GroupFormValues,
} from "@/features/split/groups/groups.schemas";
import { supabase } from "@/lib/supabase";

const GROUP_FIELDS = "id, name, group_type, default_currency, start_date, end_date, revision";
const REQUEST_TIMEOUT_MS = 20_000;

async function request<T>(signal: AbortSignal, run: (signal: AbortSignal) => PromiseLike<T>) {
  if (signal.aborted) throw new Error("Cancelled");
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timeout = setTimeout(abort, REQUEST_TIMEOUT_MS);
  signal.addEventListener("abort", abort);
  try {
    return await run(controller.signal);
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener("abort", abort);
  }
}

function ownedGroups(userId: string) {
  return supabase
    .from("split_ledgers")
    .select(GROUP_FIELDS)
    .eq("creator_id", userId)
    .eq("kind", "group")
    .is("archived_at", null);
}

export async function fetchGroups(
  userId: string,
  cursor: string | null,
  limit: number,
  signal: AbortSignal,
) {
  const query = ownedGroups(userId).order("id").limit(limit);
  if (cursor) query.gt("id", cursor);
  const { data, error } = await request(signal, (s) => query.abortSignal(s));
  if (error) throw new Error("Group list unavailable");
  return groupRowSchema.array().parse(data);
}

export async function fetchGroup(userId: string, id: string, signal: AbortSignal) {
  if (!z.uuid().safeParse(id).success) return null;
  const { data, error } = await request(signal, (s) =>
    ownedGroups(userId).eq("id", id).abortSignal(s).maybeSingle(),
  );
  if (error) throw new Error("Group unavailable");
  return groupRowSchema.nullable().parse(data);
}

export async function fetchActivity(
  userId: string,
  groupId: string | undefined,
  before: number | null,
  limit: number,
  signal: AbortSignal,
) {
  const query = supabase
    .from("split_activity")
    .select("id, event_type, created_at, revision, split_ledgers!inner(name)")
    .eq("actor_id", userId)
    .limit(limit);
  if (groupId) {
    query.eq("ledger_id", groupId).order("revision", { ascending: false });
    if (before) query.lt("revision", before);
  } else {
    query.order("created_at", { ascending: false }).order("id");
  }
  const { data, error } = await request(signal, (s) => query.abortSignal(s));
  if (error) throw new Error("Group history unavailable");
  return eventSchema.array().parse(data);
}

type SaveResult =
  | { ok: true; id: string }
  | { ok: false; error: "invalid" | "conflict" | "unavailable" | "saveError" };

export async function saveGroup(
  userId: string,
  requestId: string,
  values: GroupFormValues,
  original: Group | undefined,
  signal: AbortSignal,
): Promise<SaveResult> {
  const { data, error } = await request(signal, (s) =>
    supabase
      .rpc("save_split_group", {
        p_expected_user: userId,
        p_request_id: requestId,
        p_group_id: original?.id ?? null,
        p_revision: original?.revision ?? null,
        p_name: values.name,
        p_type: values.type,
        p_start: values.start || null,
        p_end: values.end || null,
      })
      .abortSignal(s),
  );
  if (error) {
    if (error.code === "PT409" || error.code === "23505") return { ok: false, error: "conflict" };
    if (error.code === "42501") return { ok: false, error: "unavailable" };
    if (error.code === "23514" || error.code.startsWith("22"))
      return { ok: false, error: "invalid" };
    return { ok: false, error: "saveError" };
  }
  return { ok: true, id: z.uuid().parse(data) };
}
