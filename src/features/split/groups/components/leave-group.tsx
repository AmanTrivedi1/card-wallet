import { router, usePreventRemove } from "expo-router";
import { Text } from "react-native";
import { Button } from "@/components/ui/button";
import { FormScreen } from "@/components/ui/form-screen";
import { Notice } from "@/components/ui/notice";
import { useBalances } from "@/features/split/balances/hooks/use-balances";
import { isMemberSettled } from "@/features/split/balances/utils/balances";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import type { Group } from "@/features/split/groups/groups.schemas";
import { useGroupAction } from "@/features/split/groups/hooks/use-group-action";
import { removeMember } from "@/features/split/groups/services/group-lifecycle.service";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { GroupCover } from "./group-cover";

export type LeaveGroupProps = { group: Group };
export function LeaveGroup({ group }: LeaveGroupProps) {
  const user = useSplitUser();
  const rows = useBalances().data?.groups.get(group.id);
  const { submit, busy, error } = useGroupAction();
  const allowLeaving = usePreventRemove(busy);
  const isSettled = !rows || !user || isMemberSettled(rows, user.id);
  async function leave() {
    const hasLeft = await submit((userId, signal) =>
      removeMember(userId, group.id, userId, signal),
    );
    if (!hasLeft) return;
    allowLeaving();
    router.dismissTo("/split");
  }
  return (
    <FormScreen
      sensitive
      contentClassName="gap-4"
      action={
        isSettled
          ? {
              title: messages.leave,
              variant: "danger",
              loading: busy,
              onPress: () => void leave(),
            }
          : {
              title: messages.reviewBalances,
              onPress: () =>
                router.navigate({
                  pathname: "/split/groups/balances/[groupId]",
                  params: { groupId: group.id },
                }),
            }
      }
      actionHint={error ? <Notice message={error} /> : null}
    >
      <ExpenseHeading title={messages.leaveTitle} accent={messages.group} />
      <GroupCover type={group.type} name={group.name} />
      <Text className="rounded-lg bg-accent/10 p-4 font-body text-sm text-foreground">
        {isSettled ? messages.leaveHint : messages.leaveUnsettled}
      </Text>
      <Button variant="link" title={messages.stay} disabled={busy} onPress={() => router.back()} />
    </FormScreen>
  );
}
