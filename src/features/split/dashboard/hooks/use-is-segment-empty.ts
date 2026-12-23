import { useGroups } from "@/features/split/groups/hooks/use-groups";
import { useConnections } from "@/features/split/invitations/hooks/use-invitations";

export type Segment = "groups" | "friends" | "activity";

export function useIsSegmentEmpty(segment: Segment) {
  const groups = useGroups().data?.pages.flat();
  const connections = useConnections().data;
  if (segment === "groups") return groups?.length === 0;
  if (segment === "friends")
    return connections?.friends.length === 0 && connections.blocked.length === 0;
  return false;
}
