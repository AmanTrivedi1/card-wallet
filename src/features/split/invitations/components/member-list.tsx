import { useTheme } from "@/theme/use-theme";
import { ChevronRight } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { FieldLabel } from "@/components/ui/field-label";
import { RetryNotice } from "@/components/ui/retry-notice";
import { LoadingState } from "@/components/ui/loading-state";
import { useSplitUser } from "@/features/split/shared/use-split-user";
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
      {query.isPending && <LoadingState />}
      {query.isError && (
        <RetryNotice
          message={messages.failed}
          isRetrying={query.isFetching}
          onRetry={() => void query.refetch()}
        />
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
            <Text className="type-strong text-accent">
              {member.display_alias.slice(0, 1).toUpperCase()}
            </Text>
          </View>
          <Text className="flex-1 type-row-title text-foreground">
            {member.user_id === user?.id ? messages.you : member.display_alias}
          </Text>
          {member.user_id !== user?.id && <ChevronRight color={colors.mutedForeground} size={18} />}
        </Pressable>
      ))}
    </View>
  );
}
