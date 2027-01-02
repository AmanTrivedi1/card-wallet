import { z } from "zod";
import { supabase } from "@/lib/supabase";
import { toRejection, type Rejection } from "@/features/split/shared/rejection";
import {
  healthSchema,
  historyEntrySchema,
  personSchema,
  summarySchema,
  type AdminPerson,
  type AdminSummary,
  type AppHealth,
  type Audience,
  type HistoryCursor,
  type HistoryEntry,
  type MessageFormValues,
  type PeopleCursor,
  type PeopleFilter,
} from "@/features/admin/admin.schemas";

export const PEOPLE_PAGE_SIZE = 30;
export const HISTORY_PAGE_SIZE = 30;

export type AdminMessage = MessageFormValues & { audience: Audience; personId: string | null };

export type PersonAction = "blocked" | "unblocked" | "logged_out" | "deleted";

export type ActionResult = { ok: true } | { ok: false; error: Rejection };

type SendResult = { ok: true; reached: number } | { ok: false; error: Rejection };

export async function fetchIsAdmin(signal: AbortSignal): Promise<boolean> {
  const { data, error } = await supabase.rpc("is_admin").abortSignal(signal);
  if (error) throw new Error("Admin access unavailable");
  return z.boolean().parse(data);
}

export async function fetchSummary(userId: string, signal: AbortSignal): Promise<AdminSummary> {
  const { data, error } = await supabase
    .rpc("read_admin_summary", { p_user: userId })
    .abortSignal(signal);
  if (error) throw new Error("Admin numbers unavailable");
  return summarySchema.parse(data);
}

export async function fetchPeople(
  userId: string,
  search: string,
  filter: PeopleFilter,
  after: PeopleCursor | null,
  signal: AbortSignal,
): Promise<AdminPerson[]> {
  const { data, error } = await supabase
    .rpc("read_admin_people", {
      p_user: userId,
      p_search: search,
      p_filter: filter,
      p_joined_before: after?.joinedAt ?? null,
      p_id_before: after?.id ?? null,
      p_limit: PEOPLE_PAGE_SIZE,
    })
    .abortSignal(signal);
  if (error) throw new Error("People unavailable");
  return z.array(personSchema).parse(data);
}

export async function fetchPerson(
  userId: string,
  personId: string,
  signal: AbortSignal,
): Promise<AdminPerson | null> {
  const { data, error } = await supabase
    .rpc("read_admin_person", { p_user: userId, p_person: personId })
    .abortSignal(signal);
  if (error) throw new Error("Person unavailable");
  return z.array(personSchema).parse(data)[0] ?? null;
}

export async function sendMessage(
  userId: string,
  requestId: string,
  { audience, personId, title, body }: AdminMessage,
): Promise<SendResult> {
  const { data, error } = await supabase.rpc("send_admin_message", {
    p_user: userId,
    p_request_id: requestId,
    p_audience: audience,
    p_person: personId,
    p_title: title,
    p_body: body,
  });
  if (!error) return { ok: true, reached: z.number().parse(data) };
  const rejection = toRejection(error.code);
  if (!rejection) throw new Error("Message not confirmed");
  return { ok: false, error: rejection };
}

function toActionResult(error: { code: string } | null): ActionResult {
  if (!error) return { ok: true };
  const rejection = toRejection(error.code);
  if (!rejection) throw new Error("Action not confirmed");
  return { ok: false, error: rejection };
}

export async function managePerson(
  userId: string,
  requestId: string,
  personId: string,
  action: PersonAction,
): Promise<ActionResult> {
  const { error } = await supabase.rpc("manage_admin_person", {
    p_user: userId,
    p_request_id: requestId,
    p_person: personId,
    p_action: action,
  });
  return toActionResult(error);
}

export async function setAppPaused(
  userId: string,
  requestId: string,
  isPaused: boolean,
): Promise<ActionResult> {
  const { error } = await supabase.rpc("set_app_paused", {
    p_user: userId,
    p_request_id: requestId,
    p_paused: isPaused,
  });
  return toActionResult(error);
}

export async function fetchHistory(
  userId: string,
  after: HistoryCursor | null,
  signal: AbortSignal,
): Promise<HistoryEntry[]> {
  const { data, error } = await supabase
    .rpc("read_admin_history", {
      p_user: userId,
      p_before: after?.createdAt ?? null,
      p_id_before: after?.id ?? null,
      p_limit: HISTORY_PAGE_SIZE,
    })
    .abortSignal(signal);
  if (error) throw new Error("History unavailable");
  return z.array(historyEntrySchema).parse(data);
}

export async function fetchHealth(userId: string, signal: AbortSignal): Promise<AppHealth> {
  const startedAt = Date.now();
  const { data, error } = await supabase
    .rpc("read_admin_health", { p_user: userId })
    .abortSignal(signal);
  if (error) throw new Error("Health unavailable");
  return { ...healthSchema.parse(data), answeredInMs: Date.now() - startedAt };
}
