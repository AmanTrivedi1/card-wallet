import { z } from "zod";
import {
  connectionsSchema,
  membersSchema,
  responseSchema,
  type InviteAction,
  type InviteTarget,
  type InviteFormValues,
} from "@/features/split/invitations/invitations.schemas";
import { request } from "@/features/split/shared/request";
import { supabase } from "@/lib/supabase";

async function call(
  userId: string,
  signal: AbortSignal,
  operation: string,
  params: Record<string, unknown> = {},
): Promise<unknown> {
  const { data, error } = await request(signal, (s) =>
    supabase.rpc(operation, { ...params, p_user: userId }).abortSignal(s),
  );
  // Replace cached members on denied access. Network failures still allow a retry.
  if (operation === "split_members_for" && error?.code === "42501") return [];
  if (error) throw new Error("Split request failed");
  return data;
}

export async function fetchConnections(userId: string, signal: AbortSignal) {
  return connectionsSchema.parse(await call(userId, signal, "split_connections"));
}
export async function fetchMembers(userId: string, signal: AbortSignal, groupId: string) {
  return membersSchema.parse(await call(userId, signal, "split_members_for", { p_group: groupId }));
}
export async function issueInvite(
  userId: string,
  signal: AbortSignal,
  values: InviteFormValues,
  token: string,
  groupId?: string,
) {
  return z
    .uuid()
    .nullable()
    .parse(
      await call(userId, signal, "issue_split_invite", {
        p_group: groupId ?? null,
        p_email: values.email,
        p_label: values.name,
        p_token: token,
      }),
    );
}
export async function respondToInvite(
  userId: string,
  signal: AbortSignal,
  target: InviteTarget,
  action: InviteAction,
) {
  return responseSchema.parse(
    await call(userId, signal, "respond_split_invite", {
      p_id: "id" in target ? target.id : null,
      p_token: "token" in target ? target.token : null,
      p_action: action,
    }),
  );
}
export async function revokeInvite(userId: string, signal: AbortSignal, id: string) {
  return z
    .enum(["revoked", "accepted", "declined"])
    .parse(await call(userId, signal, "revoke_split_invite", { p_id: id }));
}
export async function setBlock(userId: string, signal: AbortSignal, id: string, blocked: boolean) {
  await call(userId, signal, "set_split_block", { p_other: id, p_block: blocked });
}
