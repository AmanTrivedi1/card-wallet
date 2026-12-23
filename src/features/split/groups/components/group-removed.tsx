import { usePreventRemove } from "expo-router";
import { FormScreen } from "@/components/ui/form-screen";
import { Notice } from "@/components/ui/notice";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { TrashBadge } from "@/features/split/expenses/components/trash-badge";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import type { Group } from "@/features/split/groups/groups.schemas";
import { useGroupAction } from "@/features/split/groups/hooks/use-group-action";
import { useGroup } from "@/features/split/groups/hooks/use-groups";
import { setGroupDeleted } from "@/features/split/groups/services/group-lifecycle.service";
import { GroupActivity } from "./group-activity";

export type GroupRemovedProps = { group: Group };

export function GroupRemoved({ group }: GroupRemovedProps) {
  const { refetch } = useGroup(group.id);
  const { submit, busy, error } = useGroupAction(refetch);
  usePreventRemove(busy);
  const change = { groupId: group.id, revision: group.revision, deleted: false };
  return (
    <FormScreen
      contentClassName="gap-4"
      action={{
        title: messages.restore,
        loading: busy,
        onPress: () => void submit((userId, signal) => setGroupDeleted(userId, change, signal)),
      }}
      actionHint={error ? <Notice message={error} /> : null}
    >
      <ExpenseHeading title={messages.pastTitle} accent={messages.group} />
      <TrashBadge title={group.name + " "} accent={messages.deleted} hint={messages.restoreHint} />
      <GroupActivity groupId={group.id} />
    </FormScreen>
  );
}
