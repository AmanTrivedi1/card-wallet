import { Text } from "react-native";
import { router } from "expo-router";
import { GroupCover } from "./group-cover";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import type { Group } from "@/features/split/groups/groups.schemas";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import {
  useLeaveGroup,
  useSettledMemberAction,
} from "@/features/split/groups/hooks/use-group-action";

export type LeaveGroupProps = { group: Group };
export function LeaveGroup({ group }: LeaveGroupProps) {
  const user = useSplitUser();
  const { leave, busy, error } = useLeaveGroup(group.id);
  const { action, isUnsettled, notice } = useSettledMemberAction(group.id, user?.id, {
    title: messages.leave,
    loading: busy,
    onPress: () => void leave(),
  });
  const problem = error ?? notice;
  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-md"
      action={action}
      actionHint={problem ? <Notice message={problem} /> : null}
    >
      <ScreenHeader back="/split" title={messages.leaveTitle} accent={messages.group} />
      <GroupCover type={group.type} name={group.name} />
      <Text className="rounded-lg bg-accent/10 p-space-md type-description text-foreground">
        {isUnsettled ? messages.leaveUnsettled : messages.leaveHint}
      </Text>
      <Button variant="link" title={messages.stay} disabled={busy} onPress={() => router.back()} />
    </FormScreen>
  );
}
