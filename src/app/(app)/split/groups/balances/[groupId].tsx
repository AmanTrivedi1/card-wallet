import { useLocalSearchParams } from "expo-router";
import { GroupBalances } from "@/features/split/balances/components/group-balances";
import { GroupLoader } from "@/features/split/groups/components/group-loader";
export default function GroupBalancesScreen() {
  const { groupId, review } = useLocalSearchParams<{ groupId: string; review?: string }>();
  return (
    <GroupLoader groupId={groupId}>
      {(group) => <GroupBalances group={group} review={review === "1"} />}
    </GroupLoader>
  );
}
