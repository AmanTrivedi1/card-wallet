import type { ReactNode } from "react";
import { ActivityRow } from "./activity-row";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { ActivityIndicator, View } from "react-native";
import { FieldLabel } from "@/components/ui/field-label";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import { useGroupActivity } from "@/features/split/groups/hooks/use-groups";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";

export type GroupActivityProps = { empty: ReactNode };

export function GroupActivity({ empty }: GroupActivityProps) {
  const query = useGroupActivity();
  const user = useSplitUser();
  if (query.isPending)
    return (
      <ActivityIndicator
        className="my-space-3xl text-accent"
        accessibilityLabel={messages.history}
      />
    );
  const events = query.data?.pages.flat() ?? [];
  if (!query.isError && !events.length) return empty;
  return (
    <View className="mt-space-md gap-space-sm">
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
