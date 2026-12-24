import { useLocalSearchParams } from "expo-router";
import { GroupLoader } from "@/features/split/groups/components/group-loader";
import { MemberDetails } from "@/features/split/groups/components/member-details";
import { MemberDetailsSkeleton } from "@/features/split/groups/components/member-details-skeleton";

export default function GroupMemberScreen() {
  const { groupId, memberId } = useLocalSearchParams<{ groupId: string; memberId: string }>();
  return (
    <GroupLoader groupId={groupId} skeleton={<MemberDetailsSkeleton />}>
      {(group) => <MemberDetails group={group} memberId={memberId} />}
    </GroupLoader>
  );
}
