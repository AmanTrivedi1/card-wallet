import { router, usePreventRemove } from "expo-router";
import { Button } from "@/components/ui/button";
import { FormScreen } from "@/components/ui/form-screen";
import { Notice } from "@/components/ui/notice";
import { useBalances } from "@/features/split/balances/hooks/use-balances";
import { isMemberSettled } from "@/features/split/balances/utils/balances";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { TrashBadge } from "@/features/split/expenses/components/trash-badge";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import type { Group } from "@/features/split/groups/groups.schemas";
import { useSetGroupDeleted } from "@/features/split/groups/hooks/use-group-action";

export type GroupDeleteProps = { group: Group };

export function GroupDelete({ group }: GroupDeleteProps) {
  const rows = useBalances().data?.groups.get(group.id) ?? [];
  const { save, busy, error } = useSetGroupDeleted(group, true);
  const allowLeaving = usePreventRemove(busy);
  const hasOpenBalances = rows.some(({ ledger }) =>
    ledger.members.some((member) => !isMemberSettled(rows, member.id)),
  );

  async function remove() {
    if (!(await save())) return;
    allowLeaving();
    router.dismissTo({ pathname: "/split/groups/[groupId]", params: { groupId: group.id } });
  }
  return (
    <FormScreen
      sensitive
      contentClassName="gap-4"
      action={{
        title: messages.delete,
        variant: "danger",
        loading: busy,
        onPress: () => void remove(),
      }}
      actionHint={error ? <Notice message={error} /> : null}
    >
      <ExpenseHeading title={messages.deleteTitle} accent={messages.group} />
      <TrashBadge
        title={messages.deleteTitle}
        accent={group.name + "?"}
        hint={messages.deleteHint}
      />
      {hasOpenBalances && <Notice message={messages.deleteUnsettled} />}
      <Button
        variant="link"
        title={messages.cancel}
        disabled={busy}
        onPress={() => router.back()}
      />
    </FormScreen>
  );
}
