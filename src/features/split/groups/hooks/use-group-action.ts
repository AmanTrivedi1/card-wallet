import { useState } from "react";
import { toast } from "@/lib/toast";
import { useGroup, useGroups } from "./use-groups";
import { router, usePreventRemove } from "expo-router";
import type { Group } from "@/features/split/groups/groups.schemas";
import { useSplitAction } from "@/features/split/shared/use-split-action";
import { BALANCE_MESSAGES } from "@/features/split/balances/balances.messages";
import { useSettledStatus } from "@/features/split/balances/hooks/use-balances";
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
  const { refetch } = useGroups();
  const { submit, busy, error } = useGroupAction(refetch);
  const allowLeaving = usePreventRemove(busy);
  async function leave() {
    if (!(await submit((userId, signal) => removeMember(userId, groupId, userId, signal)))) return;
    allowLeaving();
    router.dismissTo("/split");
    toast.add({ title: messages.savedToast.left });
  }
  return { leave, busy, error };
}

type MemberAction = { title: string; loading?: boolean; onPress: () => void };

export function useSettledMemberAction(
  groupId: string,
  memberId: string | undefined,
  whenSettled: MemberAction,
) {
  const { status, retry } = useSettledStatus(groupId, memberId);
  const reviewBalances = () =>
    router.navigate({ pathname: "/split/groups/balances/[groupId]", params: { groupId } });

  if (status === "open")
    return {
      isUnsettled: true,
      action: { title: messages.reviewBalances, onPress: reviewBalances },
    };
  if (status === "unavailable")
    return {
      isUnsettled: false,
      action: { title: messages.retry, onPress: retry },
      notice: BALANCE_MESSAGES.unavailable,
    };
  return {
    isUnsettled: false,
    action: {
      ...whenSettled,
      variant: "danger" as const,
      loading: whenSettled.loading || status === "loading",
    },
  };
}

export function useRemoveMember(groupId: string, memberId: string) {
  const { refetch } = useMembers(groupId);
  const { submit, busy, error } = useGroupAction(refetch);
  const remove = () => submit((userId, signal) => removeMember(userId, groupId, memberId, signal));
  return { remove, busy, error };
}
