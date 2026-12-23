import { useState } from "react";
import { useGroup, useGroups } from "./use-groups";
import type { Group } from "@/features/split/groups/groups.schemas";
import { useSplitAction } from "@/features/split/shared/use-split-action";
import { useMembers } from "@/features/split/invitations/hooks/use-invitations";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import {
  removeMember,
  setGroupDeleted,
  type GroupRejection,
  type GroupResult,
} from "@/features/split/groups/services/group-lifecycle.service";

function useGroupAction(refetch: () => Promise<unknown>) {
  const { run, busy, failed } = useSplitAction(refetch);
  const [rejection, setRejection] = useState<GroupRejection | null>(null);

  async function submit(action: (userId: string, signal: AbortSignal) => Promise<GroupResult>) {
    setRejection(null);
    const result = await run(action);
    if (!result) return false;
    if (!result.ok) setRejection(result.error);
    return result.ok;
  }

  return {
    submit,
    busy,
    error: failed ? messages.saveError : rejection ? messages.rejections[rejection] : undefined,
  };
}

export function useSetGroupDeleted({ id: groupId, revision }: Group, deleted: boolean) {
  const { refetch } = useGroup(groupId);
  const { submit, busy, error } = useGroupAction(refetch);
  const save = () =>
    submit((userId, signal) => setGroupDeleted(userId, { groupId, revision, deleted }, signal));
  return { save, busy, error };
}

export function useLeaveGroup(groupId: string) {
  // Reload the list shown next. Reloading this group would close the screen too early.
  const { refetch } = useGroups();
  const { submit, busy, error } = useGroupAction(refetch);
  const leave = () => submit((userId, signal) => removeMember(userId, groupId, userId, signal));
  return { leave, busy, error };
}

export function useRemoveMember(groupId: string, memberId: string) {
  const { refetch } = useMembers(groupId);
  const { submit, busy, error } = useGroupAction(refetch);
  const remove = () => submit((userId, signal) => removeMember(userId, groupId, memberId, signal));
  return { remove, busy, error };
}
