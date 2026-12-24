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
import { BALANCE_MESSAGES } from "@/features/split/balances/balances.messages";
import { useAllMembers } from "@/features/split/invitations/hooks/use-invitations";
import { INVITE_MESSAGES } from "@/features/split/invitations/invitations.messages";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import {
  useFriendRowsInGroup,
  useSettledStatus,
} from "@/features/split/balances/hooks/use-balances";

export type MemberDetailsProps = { group: Group; memberId: string };
export function MemberDetails({ group, memberId }: MemberDetailsProps) {
  const query = useAllMembers(group.id);
  const balances = useFriendRowsInGroup(memberId, group.id);
  const { status, retry } = useSettledStatus(group.id, memberId);
  const [isRemoving, setIsRemoving] = useState(false);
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
        action={
          status === "open"
            ? {
                title: messages.reviewBalances,
                onPress: () =>
                  router.navigate({
                    pathname: "/split/groups/balances/[groupId]",
                    params: { groupId: group.id },
                  }),
              }
            : status === "unavailable"
              ? { title: messages.retry, onPress: retry }
              : {
                  title: messages.remove,
                  variant: "danger",
                  loading: status === "loading",
                  onPress: () => setIsRemoving(true),
                }
        }
        actionHint={
          status === "unavailable" ? <Notice message={BALANCE_MESSAGES.unavailable} /> : null
        }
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
        {status === "open" && (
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
