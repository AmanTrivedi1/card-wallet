import { useState } from "react";
import { Text } from "react-native";
import { router } from "expo-router";
import { Card } from "@/components/ui/card";
import { formatDayMonth } from "@/utils/date";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { FormScreen } from "@/components/ui/form-screen";
import { RemoveMemberSheet } from "./remove-member-sheet";
import { ScreenHeader } from "@/components/ui/screen-header";
import { StatusScreen } from "@/components/ui/status-screen";
import { splitTitle } from "@/features/split/shared/split-title";
import { MemberDetailsSkeleton } from "./member-details-skeleton";
import type { Group } from "@/features/split/groups/groups.schemas";
import { balanceLabel } from "@/features/split/balances/utils/format-balance";
import { useAllMembers } from "@/features/split/invitations/hooks/use-invitations";
import { INVITE_MESSAGES } from "@/features/split/invitations/invitations.messages";
import { useFriendRowsInGroup } from "@/features/split/balances/hooks/use-balances";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import { useSettledMemberAction } from "@/features/split/groups/hooks/use-group-action";

export type MemberDetailsProps = { group: Group; memberId: string };
export function MemberDetails({ group, memberId }: MemberDetailsProps) {
  const query = useAllMembers(group.id);
  const balances = useFriendRowsInGroup(memberId, group.id);
  const [isRemoving, setIsRemoving] = useState(false);
  const { action, isUnsettled, notice } = useSettledMemberAction(group.id, memberId, {
    title: messages.remove,
    onPress: () => setIsRemoving(true),
  });
  const member = query.data?.find((person) => person.user_id === memberId);
  if (query.isPending) return <MemberDetailsSkeleton />;

  if (!member || (member.status === "left" && !isRemoving))
    return (
      <StatusScreen
        message={query.isError ? INVITE_MESSAGES.loadFailed : messages.memberUnavailable}
        action={{ label: messages.back, href: "/split" }}
        onRetry={query.isError ? () => void query.refetch() : undefined}
      />
    );
  const name = member.display_alias;
  const joined = new Date(member.joined_at);
  return (
    <>
      <FormScreen
        sensitive
        contentClassName="gap-space-md"
        action={action}
        actionHint={notice ? <Notice message={notice} /> : null}
      >
        <ScreenHeader back="/split" {...splitTitle(name)} />
        <Card className="gap-space-2xs">
          {balances.map((row) => (
            <Text key={row.ledger.currency} className="type-amount-sm text-foreground">
              {balanceLabel(row)}
            </Text>
          ))}
          <Text className="type-description text-muted-foreground">{group.name}</Text>
          <Text className="type-description text-muted-foreground">
            {messages.memberSince} {formatDayMonth(joined)} {joined.getFullYear()}
          </Text>
        </Card>
        {isUnsettled && (
          <Text className="rounded-lg bg-accent/10 p-space-md type-description text-foreground">
            {messages.memberUnsettled}
          </Text>
        )}
        <Button variant="link" title={messages.backToGroup} onPress={() => router.back()} />
      </FormScreen>
      {isRemoving && (
        <RemoveMemberSheet
          groupId={group.id}
          member={{ id: memberId, name }}
          onClose={() => setIsRemoving(false)}
          onRemoved={() => router.back()}
        />
      )}
    </>
  );
}
