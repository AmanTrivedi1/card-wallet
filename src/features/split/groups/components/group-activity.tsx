import type { ReactNode } from "react";
import { ActivityIndicator, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { Notice } from "@/components/ui/notice";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import { useGroupActivity } from "@/features/split/groups/hooks/use-groups";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { ActivityRow } from "./activity-row";

export type GroupActivityProps = { empty: ReactNode };

/** The latest activity across all groups. */
export function GroupActivity({ empty }: GroupActivityProps) {
  const query = useGroupActivity();
  const user = useSplitUser();
  if (query.isPending)
    return <ActivityIndicator className="my-8 text-accent" accessibilityLabel={messages.history} />;
  const events = query.data?.pages.flat() ?? [];
  if (!query.isError && !events.length) return empty;
  return (
    <View className="mt-4 gap-3">
      {events.some((event) => event.expense_id) && <ScreenCaptureGuard />}
      <FieldLabel label={messages.recent} />
      {query.isError && (
        <>
          <Notice message={messages.activityError} />
          <Button
            title={messages.retry}
            loading={query.isFetching}
            variant="secondary"
            onPress={() => void query.refetch()}
          />
        </>
      )}
      {events.map((event) => (
        <ActivityRow key={event.id} event={event} userId={user?.id} showGroup />
      ))}
    </View>
  );
}
