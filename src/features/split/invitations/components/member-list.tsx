import { ActivityIndicator, Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { Notice } from "@/components/ui/notice";
import { useMembers } from "@/features/split/invitations/hooks/use-invitations";
import { INVITE_MESSAGES as messages } from "@/features/split/invitations/invitations.messages";
import { useSplitUser } from "@/features/split/shared/use-split-user";

export type MemberListProps = { groupId: string };
export function MemberList({ groupId }: MemberListProps) {
  const user = useSplitUser();
  const query = useMembers(groupId);
  return (
    <View className="gap-3">
      <FieldLabel label={messages.members} />
      {query.isPending && <ActivityIndicator className="text-accent" />}
      {query.isError && (
        <>
          <Notice message={messages.failed} />
          <Button variant="link" title={messages.retry} onPress={() => void query.refetch()} />
        </>
      )}
      {query.data?.map((member) => (
        <View
          key={member.user_id}
          className="flex-row items-center gap-3 rounded-xl border border-border bg-card p-4"
        >
          <View className="size-10 items-center justify-center rounded-full bg-accent/10">
            <Text className="font-body-semibold text-accent">
              {member.display_alias.slice(0, 1).toUpperCase()}
            </Text>
          </View>
          <Text className="flex-1 font-body-semibold text-md text-foreground">
            {member.user_id === user?.id ? messages.you : member.display_alias}
          </Text>
          <Text className="font-body text-sm text-accent">
            {member.role === "owner" ? messages.owner : messages.member}
          </Text>
        </View>
      ))}
    </View>
  );
}
