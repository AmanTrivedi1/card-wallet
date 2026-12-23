import { useTheme } from "@/theme/use-theme";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { ChevronRight } from "lucide-react-native";
import { FieldLabel } from "@/components/ui/field-label";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useMembers } from "@/features/split/invitations/hooks/use-invitations";
import { INVITE_MESSAGES as messages } from "@/features/split/invitations/invitations.messages";

export type MemberListProps = { groupId: string; onSelect: (memberId: string) => void };
export function MemberList({ groupId, onSelect }: MemberListProps) {
  const { colors } = useTheme();
  const user = useSplitUser();
  const query = useMembers(groupId);
  return (
    <View className="gap-space-sm">
      <FieldLabel label={messages.members} />
      {query.isPending && <ActivityIndicator className="text-accent" />}
      {query.isError && (
        <>
          <Notice message={messages.failed} />
          <Button variant="link" title={messages.retry} onPress={() => void query.refetch()} />
        </>
      )}
      {query.data?.map((member) => (
        <Pressable
          key={member.user_id}
          accessibilityRole={member.user_id === user?.id ? "text" : "button"}
          disabled={member.user_id === user?.id}
          className="flex-row items-center gap-space-sm rounded-xl border border-border bg-card p-card active:opacity-70"
          onPress={() => onSelect(member.user_id)}
        >
          <View className="size-10 items-center justify-center rounded-full bg-accent/10">
            <Text className="font-body-semibold text-accent">
              {member.display_alias.slice(0, 1).toUpperCase()}
            </Text>
          </View>
          <Text className="flex-1 font-body-semibold text-md text-foreground">
            {member.user_id === user?.id ? messages.you : member.display_alias}
          </Text>
          {member.user_id !== user?.id && <ChevronRight color={colors.mutedForeground} size={18} />}
        </Pressable>
      ))}
    </View>
  );
}
