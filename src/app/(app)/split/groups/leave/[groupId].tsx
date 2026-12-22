import { useLocalSearchParams } from "expo-router";
import { GroupLoader } from "@/features/split/groups/components/group-loader";
import { LeaveGroup } from "@/features/split/groups/components/leave-group";

export default function LeaveGroupScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  return <GroupLoader groupId={groupId}>{(group) => <LeaveGroup group={group} />}</GroupLoader>;
}
