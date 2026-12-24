import { useLocalSearchParams } from "expo-router";
import { GroupForm } from "@/features/split/groups/components/group-form";
import { GroupLoader } from "@/features/split/groups/components/group-loader";
import { GroupFormSkeleton } from "@/features/split/groups/components/group-form-skeleton";

export default function EditGroupScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  return (
    <GroupLoader groupId={groupId} skeleton={<GroupFormSkeleton />}>
      {(group) => <GroupForm key={group.id} group={group} />}
    </GroupLoader>
  );
}
