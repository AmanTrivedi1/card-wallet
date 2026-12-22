import { skipToken, useQuery } from "@tanstack/react-query";
import type { GroupMember } from "@/features/split/invitations/invitations.schemas";
import {
  fetchConnections,
  fetchMembers,
} from "@/features/split/invitations/services/invitations.service";
import { useSplitUser } from "@/features/split/shared/use-split-user";

export function useConnections() {
  const user = useSplitUser();
  return useQuery({
    queryKey: ["split", user?.id, "connections"],
    queryFn: user ? ({ signal }) => fetchConnections(user.id, signal) : skipToken,
    staleTime: 0,
  });
}

function useMemberQuery<T>(groupId: string | undefined, select: (members: GroupMember[]) => T) {
  const user = useSplitUser();
  return useQuery({
    queryKey: ["split", user?.id, "members", groupId],
    queryFn: user && groupId ? ({ signal }) => fetchMembers(user.id, signal, groupId) : skipToken,
    staleTime: 0,
    select,
  });
}

const selectActive = (members: GroupMember[]) =>
  members.filter((member) => member.status === "active");
const selectAll = (members: GroupMember[]) => members;

export function useMembers(groupId?: string) {
  return useMemberQuery(groupId, selectActive);
}

/** Includes people who left, to name them on earlier entries. */
export function useAllMembers(groupId?: string) {
  return useMemberQuery(groupId, selectAll);
}

export { useSplitAction as useInviteAction } from "@/features/split/shared/use-split-action";
