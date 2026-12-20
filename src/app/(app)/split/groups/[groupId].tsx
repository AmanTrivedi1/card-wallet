import { useLocalSearchParams } from "expo-router";
import { GroupLedger } from "@/features/split/groups/components/group-ledger";
import { GroupLoader } from "@/features/split/groups/components/group-loader";

export default function GroupScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  return <GroupLoader groupId={groupId}>{(group) => <GroupLedger group={group} />}</GroupLoader>;
}
