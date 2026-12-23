import { Text } from "react-native";
import { GroupCover } from "./group-cover";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { router, usePreventRemove } from "expo-router";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import type { Group } from "@/features/split/groups/groups.schemas";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { BALANCE_MESSAGES } from "@/features/split/balances/balances.messages";
import { useLeaveGroup } from "@/features/split/groups/hooks/use-group-action";
import { useSettledStatus } from "@/features/split/balances/hooks/use-balances";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";

export type LeaveGroupProps = { group: Group };
export function LeaveGroup({ group }: LeaveGroupProps) {
  const user = useSplitUser();
  const { status, retry } = useSettledStatus(group.id, user?.id);
  const { leave, busy, error } = useLeaveGroup(group.id);
  const allowLeaving = usePreventRemove(busy);
  const notice = error ?? (status === "unavailable" ? BALANCE_MESSAGES.unavailable : undefined);
  async function confirm() {
    if (!(await leave())) return;
    allowLeaving();
    router.dismissTo("/split");
  }
  return (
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
                title: messages.leave,
                variant: "danger",
                loading: busy || status === "loading",
                onPress: () => void confirm(),
              }
      }
      actionHint={notice ? <Notice message={notice} /> : null}
    >
      <ScreenHeader back="/split" title={messages.leaveTitle} accent={messages.group} />
      <GroupCover type={group.type} name={group.name} />
      <Text className="rounded-lg bg-accent/10 p-space-md type-description text-foreground">
        {status === "open" ? messages.leaveUnsettled : messages.leaveHint}
      </Text>
      <Button variant="link" title={messages.stay} disabled={busy} onPress={() => router.back()} />
    </FormScreen>
  );
}
