import { useLocalSearchParams } from "expo-router";
import { GroupLedger } from "@/features/split/groups/components/group-ledger";
import { GroupLoader } from "@/features/split/groups/components/group-loader";
import { GroupRemoved } from "@/features/split/groups/components/group-removed";
import { LedgerSkeleton } from "@/features/split/groups/components/ledger-skeleton";

export default function GroupScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  return (
    <GroupLoader groupId={groupId} allowDeleted skeleton={<LedgerSkeleton kind="group" />}>
      {(group) =>
        group.isDeleted ? <GroupRemoved group={group} /> : <GroupLedger group={group} />
      }
    </GroupLoader>
  );
}
