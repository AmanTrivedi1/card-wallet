import { View } from "react-native";
import { Trash2 } from "lucide-react-native";
import { ActivityRow } from "./activity-row";
import { usePreventRemove } from "expo-router";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { EmptyState } from "@/components/ui/empty-state";
import { FieldLabel } from "@/components/ui/field-label";
import { StatusBadge } from "@/components/ui/status-badge";
import { ScreenFooter } from "@/components/ui/screen-footer";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActivityRowsSkeleton } from "./activity-rows-skeleton";
import { HistoryList } from "@/features/split/shared/history-list";
import type { Group } from "@/features/split/groups/groups.schemas";
import { timelineIllustration } from "@/components/ui/illustrations";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import { useGroupActivity } from "@/features/split/groups/hooks/use-groups";
import { useSetGroupDeleted } from "@/features/split/groups/hooks/use-group-action";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";

export type GroupRemovedProps = { group: Group };

export function GroupRemoved({ group }: GroupRemovedProps) {
  const user = useSplitUser();
  const history = useGroupActivity(group.id);
  const events = history.data?.pages.flat() ?? [];
  const { save, busy, error } = useSetGroupDeleted(group, false);
  usePreventRemove(busy);
  const header = (
    <View className="gap-space-md px-space-md pt-screen-top">
      <ScreenHeader back="/split" title={messages.pastTitle} accent={messages.group} />
      <StatusBadge
        icon={Trash2}
        title={group.name + " "}
        accent={messages.deleted}
        message={messages.restoreHint}
      />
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
          empty={
            <EmptyState
              className="px-screen"
              illustration={timelineIllustration}
              title={messages.activityEmptyTitle}
              accent={messages.emptyAccent}
              description={messages.activityEmptyHint}
            />
          }
          skeleton={
            <View className="pt-space-sm">
              <ActivityRowsSkeleton className="mx-space-md" />
            </View>
          }
          errorMessage={messages.activityError}
          moreLabel={messages.moreActivity}
          renderItem={(event) => (
            <ActivityRow className="mx-space-md mt-space-sm" event={event} userId={user?.id} />
          )}
        />
      </View>
      <ScreenFooter>
        {error && <Notice message={error} />}
        <Button title={messages.restore} loading={busy} onPress={() => void save()} />
      </ScreenFooter>
    </SafeAreaView>
  );
}
