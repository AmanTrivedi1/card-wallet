import { useLocalSearchParams } from "expo-router";
import { GroupLedger } from "@/features/split/groups/components/group-ledger";
import { GroupLoader } from "@/features/split/groups/components/group-loader";
import { GroupRemoved } from "@/features/split/groups/components/group-removed";
import { LedgerSkeleton } from "@/features/split/groups/components/ledger-skeleton";
import { GroupRemovedSkeleton } from "@/features/split/groups/components/group-removed-skeleton";

export default function GroupScreen() {
  const { groupId, deletedName } = useLocalSearchParams<{
    groupId: string;
    deletedName?: string;
  }>();
  const skeleton = deletedName ? (
    <GroupRemovedSkeleton name={deletedName} />
  ) : (
    <LedgerSkeleton kind="group" />
  );
  return (
    <GroupLoader groupId={groupId} allowDeleted skeleton={skeleton}>
      {(group) =>
        group.isDeleted ? <GroupRemoved group={group} /> : <GroupLedger group={group} />
      }
    </GroupLoader>
  );
}
