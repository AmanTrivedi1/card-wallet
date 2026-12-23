import { View } from "react-native";
import { ActivityRow } from "./activity-row";
import { usePreventRemove } from "expo-router";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { FieldLabel } from "@/components/ui/field-label";
import { SafeAreaView } from "react-native-safe-area-context";
import { HistoryList } from "@/features/split/shared/history-list";
import type { Group } from "@/features/split/groups/groups.schemas";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import { useGroupActivity } from "@/features/split/groups/hooks/use-groups";
import { TrashBadge } from "@/features/split/expenses/components/trash-badge";
import { useSetGroupDeleted } from "@/features/split/groups/hooks/use-group-action";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";

export type GroupRemovedProps = { group: Group };

export function GroupRemoved({ group }: GroupRemovedProps) {
  const user = useSplitUser();
  const history = useGroupActivity(group.id);
  const events = history.data?.pages.flat() ?? [];
  const { save, busy, error } = useSetGroupDeleted(group, false);
  usePreventRemove(busy);
  const header = (
    <View className="gap-space-md px-space-md pt-space-3xl">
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
            <ActivityRow className="mx-space-md mt-space-sm" event={event} userId={user?.id} />
          )}
        />
      </View>
      <View className="gap-space-sm border-t border-border px-screen py-footer">
        {error && <Notice message={error} />}
        <Button title={messages.restore} loading={busy} onPress={() => void save()} />
      </View>
    </SafeAreaView>
  );
}
