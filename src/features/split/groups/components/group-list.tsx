import { View } from "react-native";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { GroupRow } from "./group-row";
import { Card } from "@/components/ui/card";
import { retryPage } from "@/lib/query-client";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { RetryNotice } from "@/components/ui/retry-notice";
import { useGroups } from "@/features/split/groups/hooks/use-groups";
import type { Breakdown } from "@/features/split/balances/utils/balances";
import { CompactListSkeleton } from "@/features/split/shared/compact-list-skeleton";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";

export type GroupListProps = {
  empty: ReactNode;
  balances?: Map<string, Breakdown[]>;
  isPast?: boolean;
};

export function GroupList({ empty, balances, isPast = false }: GroupListProps) {
  const query = useGroups(isPast);
  if (query.isPending)
    return (
      <CompactListSkeleton
        className="mt-space-md"
        label={isPast ? messages.pastList : messages.list}
      />
    );
  const groups = query.data?.pages.flat();
  const hasGroups = !!groups?.length;
  return (
    <View className="mt-space-md gap-space-sm">
      {query.isError && (
        <RetryNotice
          isFirstLoad={!groups}
          message={groups ? messages.refreshError : messages.loadError}
          isRetrying={query.isFetching}
          onRetry={() => retryPage(query)}
        />
      )}
      {groups && (
        <>
          {hasGroups ? (
            <>
              <FieldLabel label={isPast ? messages.pastList : messages.list} />
              <Card variant="list">
                {groups.map((group, index) => (
                  <GroupRow
                    key={group.id}
                    group={group}
                    balances={balances?.get(group.id)}
                    hasDivider={index > 0}
                  />
                ))}
              </Card>
            </>
          ) : (
            empty
          )}
          {query.hasNextPage && !query.isFetchNextPageError && (
            <Button
              variant="link"
              title={messages.more}
              loading={query.isFetchingNextPage}
              onPress={() => void query.fetchNextPage()}
            />
          )}
          {!isPast && (
            <Button
              variant="link"
              title={messages.past}
              onPress={() => router.navigate("/split/groups/past")}
            />
          )}
        </>
      )}
    </View>
  );
}
