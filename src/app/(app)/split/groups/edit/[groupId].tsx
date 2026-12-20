import { useLocalSearchParams } from "expo-router";
import { GroupForm } from "@/features/split/groups/components/group-form";
import { GroupLoader } from "@/features/split/groups/components/group-loader";

export default function EditGroupScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  return (
    <GroupLoader groupId={groupId} ownerOnly>
      {(group) => <GroupForm key={group.id} group={group} />}
    </GroupLoader>
  );
}
