import { useLocalSearchParams } from "expo-router";
import { GroupDelete } from "@/features/split/groups/components/group-delete";
import { GroupLoader } from "@/features/split/groups/components/group-loader";

export default function DeleteGroupScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();

  return (
    <GroupLoader groupId={groupId} allowDeleted>
      {(group) => <GroupDelete group={group} />}
    </GroupLoader>
  );
}
