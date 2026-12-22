import { useLocalSearchParams } from "expo-router";
import { GroupLedger } from "@/features/split/groups/components/group-ledger";
import { GroupLoader } from "@/features/split/groups/components/group-loader";
import { GroupRemoved } from "@/features/split/groups/components/group-removed";

export default function GroupScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  return (
    <GroupLoader groupId={groupId} allowDeleted>
      {(group) =>
        group.isDeleted ? <GroupRemoved group={group} /> : <GroupLedger group={group} />
      }
    </GroupLoader>
  );
}
