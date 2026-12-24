import { ICON_SIZE } from "@/theme/icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { ChevronRight } from "lucide-react-native";
import { FieldLabel } from "@/components/ui/field-label";
import { RetryNotice } from "@/components/ui/retry-notice";
import { MemberRowsSkeleton } from "./member-rows-skeleton";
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
      {query.isPending && <MemberRowsSkeleton />}
      {query.isError && (
        <RetryNotice
          message={messages.loadFailed}
          isRetrying={query.isFetching}
          onRetry={() => void query.refetch()}
        />
      )}
      {query.data?.map((member) => (
        <Card
          key={member.user_id}
          accessible
          className="flex-row items-center gap-space-sm"
          onPress={member.user_id === user?.id ? undefined : () => onSelect(member.user_id)}
        >
          <View className="size-10 items-center justify-center rounded-full bg-accent/10">
            <Text className="type-strong text-accent">
              {member.display_alias.slice(0, 1).toUpperCase()}
            </Text>
          </View>
          <Text className="flex-1 type-row-title text-foreground">
            {member.user_id === user?.id ? messages.you : member.display_alias}
          </Text>
          {member.user_id !== user?.id && (
            <ChevronRight color={colors.mutedForeground} size={ICON_SIZE.md} />
          )}
        </Card>
      ))}
    </View>
  );
}
