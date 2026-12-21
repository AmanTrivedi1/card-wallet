import { skipToken, useQuery } from "@tanstack/react-query";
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

export function useMembers(groupId?: string) {
  const user = useSplitUser();
  return useQuery({
    queryKey: ["split", user?.id, "members", groupId],
    queryFn: user && groupId ? ({ signal }) => fetchMembers(user.id, signal, groupId) : skipToken,
    staleTime: 0,
  });
}

export { useSplitAction as useInviteAction } from "@/features/split/shared/use-split-action";
