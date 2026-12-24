import { View } from "react-native";
import type { ReactNode } from "react";
import { ActivityRow } from "./activity-row";
import { FieldLabel } from "@/components/ui/field-label";
import { RetryNotice } from "@/components/ui/retry-notice";
import { ActivityRowsSkeleton } from "./activity-rows-skeleton";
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
      <View className="mt-space-md gap-space-sm">
        <FieldLabel label={messages.recent} />
        <ActivityRowsSkeleton showGroup />
      </View>
    );
  const events = query.data?.pages.flat() ?? [];
  if (!query.isError && !events.length) return empty;
  return (
    <View className="mt-space-md gap-space-sm">
      {events.some((event) => event.expense_id) && <ScreenCaptureGuard />}
      <FieldLabel label={messages.recent} />
      {query.isError && (
        <RetryNotice
          message={messages.activityError}
          isRetrying={query.isFetching}
          onRetry={() => void query.refetch()}
        />
      )}
      {events.map((event) => (
        <ActivityRow key={event.id} event={event} userId={user?.id} showGroup />
      ))}
    </View>
  );
}
