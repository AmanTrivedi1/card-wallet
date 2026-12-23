import { router } from "expo-router";
import type { ReactNode } from "react";
import { GroupRow } from "./group-row";
import { retryPage } from "@/lib/query-client";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { ActivityIndicator, View } from "react-native";
import { FieldLabel } from "@/components/ui/field-label";
import { useGroups } from "@/features/split/groups/hooks/use-groups";
import type { Breakdown } from "@/features/split/balances/utils/balances";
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
      <ActivityIndicator
        accessibilityLabel={messages.loading}
        className="my-space-3xl text-accent"
      />
    );
  const groups = query.data?.pages.flat();
  const hasGroups = !!groups?.length;
  return (
    <View className="mt-space-md gap-space-sm">
      {query.isError && (
        <>
          <Notice message={groups ? messages.refreshError : messages.loadError} />
          <Button
            variant="secondary"
            title={messages.retry}
            loading={query.isFetching}
            onPress={() => retryPage(query)}
          />
        </>
      )}
      {groups && (
        <>
          {hasGroups ? (
            <>
              <FieldLabel label={isPast ? messages.pastList : messages.list} />
              <View className="overflow-hidden rounded-xl border border-border bg-card px-space-sm">
                {groups.map((group, index) => (
                  <GroupRow
                    key={group.id}
                    group={group}
                    balances={balances?.get(group.id)}
                    hasDivider={index > 0}
                  />
                ))}
              </View>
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
