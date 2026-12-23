import { Trash2 } from "lucide-react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { router, usePreventRemove } from "expo-router";
import { FormScreen } from "@/components/ui/form-screen";
import { StatusBadge } from "@/components/ui/status-badge";
import { ScreenHeader } from "@/components/ui/screen-header";
import type { Group } from "@/features/split/groups/groups.schemas";
import { BALANCE_MESSAGES } from "@/features/split/balances/balances.messages";
import { useSettledStatus } from "@/features/split/balances/hooks/use-balances";
import { useSetGroupDeleted } from "@/features/split/groups/hooks/use-group-action";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";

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
      contentClassName="gap-space-md"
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
      <ScreenHeader back="/split" title={messages.deleteTitle} accent={messages.group} />
      <StatusBadge
        icon={Trash2}
        title={messages.deleteTitle}
        accent={group.name + "?"}
        message={messages.deleteHint}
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
