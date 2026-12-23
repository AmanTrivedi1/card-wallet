import { router, usePreventRemove } from "expo-router";
import { Button } from "@/components/ui/button";
import { FormScreen } from "@/components/ui/form-screen";
import { Notice } from "@/components/ui/notice";
import { BALANCE_MESSAGES } from "@/features/split/balances/balances.messages";
import { useSettledStatus } from "@/features/split/balances/hooks/use-balances";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { TrashBadge } from "@/features/split/expenses/components/trash-badge";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import type { Group } from "@/features/split/groups/groups.schemas";
import { useSetGroupDeleted } from "@/features/split/groups/hooks/use-group-action";

export type GroupDeleteProps = { group: Group };

export function GroupDelete({ group }: GroupDeleteProps) {
  const { status, retry } = useSettledStatus(group.id);
  const { save, busy, error } = useSetGroupDeleted(group, true);
  const allowLeaving = usePreventRemove(busy);
  const isUnavailable = status === "unavailable" && !group.isDeleted;
  const notice = error ?? (isUnavailable ? BALANCE_MESSAGES.unavailable : undefined);

  async function remove() {
    if (!(await save())) return;
    allowLeaving();
    router.dismissTo({ pathname: "/split/groups/[groupId]", params: { groupId: group.id } });
  }
  return (
    <FormScreen
      sensitive
      contentClassName="gap-4"
      action={
        isUnavailable
          ? { title: messages.retry, onPress: retry }
          : {
              title: messages.delete,
              variant: "danger",
              loading: busy || status === "loading",
              onPress: () => void remove(),
            }
      }
      actionHint={notice ? <Notice message={notice} /> : null}
    >
      <ExpenseHeading title={messages.deleteTitle} accent={messages.group} />
      <TrashBadge
        title={messages.deleteTitle}
        accent={group.name + "?"}
        hint={messages.deleteHint}
      />
      {status === "open" && <Notice message={messages.deleteUnsettled} />}
      <Button
        variant="link"
        title={messages.cancel}
        disabled={busy}
        onPress={() => router.back()}
      />
    </FormScreen>
  );
}
