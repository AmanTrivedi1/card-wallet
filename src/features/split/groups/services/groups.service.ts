import { z } from "zod";
import {
  eventSchema,
  groupRowSchema,
  ledgerExpenseSchema,
  type LedgerCursor,
  type Group,
  type GroupFormValues,
} from "@/features/split/groups/groups.schemas";
import { request } from "@/features/split/shared/request";
import { supabase } from "@/lib/supabase";

const GROUP_FIELDS =
  "id, archived_at, name, group_type, default_currency, start_date, end_date, revision, split_members!inner(user_id)";

function visibleGroups(userId: string) {
  return supabase
    .from("split_ledgers")
    .select(GROUP_FIELDS)
    .eq("split_members.user_id", userId)
    .eq("kind", "group");
}

export async function fetchGroups(
  userId: string,
  isDeleted: boolean,
  cursor: string | null,
  limit: number,
  signal: AbortSignal,
) {
  const query = visibleGroups(userId).order("id").limit(limit);
  if (isDeleted) query.not("archived_at", "is", null);
  else query.is("archived_at", null);
  if (cursor) query.gt("id", cursor);
  const { data, error } = await request(signal, (s) => query.abortSignal(s));
  if (error) throw new Error("Group list unavailable");
  return groupRowSchema.array().parse(data);
}

export async function fetchGroup(userId: string, id: string, signal: AbortSignal) {
  if (!z.uuid().safeParse(id).success) return null;
  const { data, error } = await request(signal, (s) =>
    visibleGroups(userId).eq("id", id).abortSignal(s).maybeSingle(),
  );
  if (error) throw new Error("Group unavailable");
  return groupRowSchema.nullable().parse(data);
}

export async function fetchGroupExpenses(
  groupId: string,
  before: LedgerCursor | null,
  limit: number,
  signal: AbortSignal,
) {
  const query = supabase
    .from("split_expenses")
    .select(
      "id,title,type,occurred_on,category,total_minor,split_expense_payers(id,member_id,amount_minor),split_expense_shares(id,member_id,amount_minor)",
    )
    .eq("ledger_id", groupId)
    .is("deleted_at", null)
    .order("occurred_on", { ascending: false })
    .order("id", { ascending: false })
    .limit(limit);
  if (before)
    query.or(
      `occurred_on.lt.${before.occurred_on},and(occurred_on.eq.${before.occurred_on},id.lt.${before.id})`,
    );
  const { data, error } = await request(signal, (s) => query.abortSignal(s));
  if (error) throw new Error("Group expenses unavailable");
  return ledgerExpenseSchema.array().parse(data);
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
    .select(
      "id, actor_id, actor_alias, expense_id, settlement_id, subject_id, subject_alias, event_type, created_at, revision, split_expenses(title,total_minor,type), split_ledgers!inner(name,split_members!inner(user_id))",
    )
    .eq("split_ledgers.split_members.user_id", userId)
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
