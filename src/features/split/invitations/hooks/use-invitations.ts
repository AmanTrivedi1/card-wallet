import { router } from "expo-router";
import { useEffect, useState } from "react";
import { skipToken, useQuery } from "@tanstack/react-query";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { useSplitAction } from "@/features/split/shared/use-split-action";
import { currentInvite, showInvite } from "@/features/split/invitations/utils/invite-link";
import type {
  Connections,
  GroupMember,
  InviteAction,
  InviteResponse,
  InviteTarget,
} from "@/features/split/invitations/invitations.schemas";
import {
  fetchConnections,
  fetchMembers,
  respondToInvite,
  revokeInvite,
  setBlock,
} from "@/features/split/invitations/services/invitations.service";

const withBlocked = ({ friends, ...connections }: Connections) => ({
  ...connections,
  friends: friends.map((friend) => ({
    ...friend,
    isBlocked: connections.blocked.some((person) => person.id === friend.id),
  })),
});

export function useConnections() {
  const user = useSplitUser();
  return useQuery({
    queryKey: ["split", user?.id, "connections"],
    queryFn: user ? ({ signal }) => fetchConnections(user.id, signal) : skipToken,
    select: withBlocked,
  });
}

function useMemberQuery<T>(groupId: string | undefined, select: (members: GroupMember[]) => T) {
  const user = useSplitUser();
  return useQuery({
    queryKey: ["split", user?.id, "members", groupId],
    queryFn: user && groupId ? ({ signal }) => fetchMembers(user.id, signal, groupId) : skipToken,
    select,
  });
}

const selectActive = (members: GroupMember[]) =>
  members.filter((member) => member.status === "active");
const selectAll = (members: GroupMember[]) => members;

export function useMembers(groupId?: string) {
  return useMemberQuery(groupId, selectActive);
}

export function useAllMembers(groupId?: string) {
  return useMemberQuery(groupId, selectAll);
}

export function useRevokeInvite() {
  const { refetch } = useConnections();
  const { run, busy, failed } = useSplitAction(refetch);
  const revoke = (id: string) => run((userId, signal) => revokeInvite(userId, signal, id));
  return { revoke, busy, failed };
}

export function useSetBlock() {
  const { refetch } = useConnections();
  const { run, busy, failed } = useSplitAction(refetch);
  const save = (id: string, blocked: boolean) =>
    run(async (userId, signal) => {
      await setBlock(userId, signal, id, blocked);
      return true;
    });
  return { save, busy, failed };
}

export function useInviteReview(target: InviteTarget) {
  const userId = useSplitUser()?.id;
  const { refetch } = useConnections();
  const { busy, failed, run } = useSplitAction(refetch);
  const [result, setResult] = useState<InviteResponse>();
  const [attempt, setAttempt] = useState(0);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    const { signal } = controller;
    respondToInvite(userId, signal, target, "review")
      .then((data) => {
        if (!signal.aborted) setResult(data);
      })
      .catch(() => {
        if (!signal.aborted) setLoadFailed(true);
      });
    return () => controller.abort();
  }, [target, userId, attempt]);

  const close = () => showInvite(null);
  async function respond(action: InviteAction) {
    const response = await run((id, signal) => respondToInvite(id, signal, target, action));
    if (!response || currentInvite() !== target) return;
    if (response.status === "accepted" && response.group_id) {
      close();
      router.navigate({
        pathname: "/split/groups/[groupId]",
        params: { groupId: response.group_id },
      });
    } else if (
      response.status === "accepted" ||
      response.status === "declined" ||
      response.status === "blocked"
    ) {
      close();
      router.navigate("/split");
    } else setResult(response);
  }
  const retry = () => {
    setLoadFailed(false);
    setAttempt(attempt + 1);
  };
  return { result, loadFailed, retry, respond, close, busy, failed };
}
