import { supabase } from "@/lib/supabase";
import { request } from "@/features/split/shared/request";
import { toRejection, type Rejection } from "@/features/split/shared/rejection";

export type GroupRejection = Rejection | "unsettled";
export type GroupResult = { ok: true } | { ok: false; error: GroupRejection };

function toResult(error: { code: string } | null): GroupResult {
  if (!error) return { ok: true };
  const reason = error.code === "PT423" ? "unsettled" : toRejection(error.code);
  if (!reason) throw new Error("Change not confirmed");
  return { ok: false, error: reason };
}

export async function removeMember(
  userId: string,
  groupId: string,
  memberId: string,
  signal: AbortSignal,
) {
  const { error } = await request(signal, (s) =>
    supabase
      .rpc("remove_split_member", { p_user: userId, p_group: groupId, p_member: memberId })
      .abortSignal(s),
  );
  return toResult(error);
}

export type GroupDeletion = { groupId: string; revision: number; deleted: boolean };

export async function setGroupDeleted(
  userId: string,
  { groupId, revision, deleted }: GroupDeletion,
  signal: AbortSignal,
) {
  const { error } = await request(signal, (s) =>
    supabase
      .rpc("set_split_group_deleted", {
        p_user: userId,
        p_group: groupId,
        p_revision: revision,
        p_deleted: deleted,
      })
      .abortSignal(s),
  );
  return toResult(error);
}
