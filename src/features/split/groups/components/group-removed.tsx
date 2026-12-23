import { usePreventRemove } from "expo-router";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { Notice } from "@/components/ui/notice";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { TrashBadge } from "@/features/split/expenses/components/trash-badge";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import type { Group } from "@/features/split/groups/groups.schemas";
import { useGroupAction } from "@/features/split/groups/hooks/use-group-action";
import { useGroup, useGroupActivity } from "@/features/split/groups/hooks/use-groups";
import { setGroupDeleted } from "@/features/split/groups/services/group-lifecycle.service";
import { HistoryList } from "@/features/split/shared/history-list";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { ActivityRow } from "./activity-row";

export type GroupRemovedProps = { group: Group };

export function GroupRemoved({ group }: GroupRemovedProps) {
  const user = useSplitUser();
  const { refetch } = useGroup(group.id);
  const history = useGroupActivity(group.id);
  const events = history.data?.pages.flat() ?? [];
  const { submit, busy, error } = useGroupAction(refetch);
  usePreventRemove(busy);
  const change = { groupId: group.id, revision: group.revision, deleted: false };
  const header = (
    <View className="gap-4 px-4 pt-8">
      <ExpenseHeading title={messages.pastTitle} accent={messages.group} />
      <TrashBadge title={group.name + " "} accent={messages.deleted} hint={messages.restoreHint} />
      <FieldLabel label={messages.history} />
    </View>
  );
  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      {events.some((event) => event.expense_id) && <ScreenCaptureGuard />}
      <View className="flex-1">
        <HistoryList
          header={header}
          query={history}
          items={events}
          emptyMessage={messages.noActivity}
          errorMessage={messages.activityError}
          moreLabel={messages.moreActivity}
          renderItem={(event) => (
            <ActivityRow className="mx-4 mt-3" event={event} userId={user?.id} />
          )}
        />
      </View>
      <View className="gap-3 border-t border-border px-6 py-3">
        {error && <Notice message={error} />}
        <Button
          title={messages.restore}
          loading={busy}
          onPress={() => void submit((userId, signal) => setGroupDeleted(userId, change, signal))}
        />
      </View>
    </SafeAreaView>
  );
}
