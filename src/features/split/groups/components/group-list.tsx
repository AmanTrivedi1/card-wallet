import { router } from "expo-router";
import type { ReactNode } from "react";
import { ActivityIndicator, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { Notice } from "@/components/ui/notice";
import type { Breakdown } from "@/features/split/balances/utils/balances";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import { useGroups } from "@/features/split/groups/hooks/use-groups";
import { GroupRow } from "./group-row";

export type GroupListProps = {
  empty: ReactNode;
  balances?: Map<string, Breakdown[]>;
  /** List deleted groups instead of current ones. */
  isPast?: boolean;
};

export function GroupList({ empty, balances, isPast = false }: GroupListProps) {
  const query = useGroups(isPast);
  if (query.isPending)
    return <ActivityIndicator accessibilityLabel={messages.loading} className="my-8 text-accent" />;
  const groups = query.data?.pages.flat();
  const hasGroups = !!groups?.length;
  return (
    <View className="mt-4 gap-3">
      {query.isError && (
        <>
          <Notice message={groups ? messages.refreshError : messages.loadError} />
          <Button
            variant="secondary"
            title={messages.retry}
            loading={query.isFetching}
            onPress={() =>
              void (query.isFetchNextPageError ? query.fetchNextPage() : query.refetch())
            }
          />
        </>
      )}
      {groups && (
        <>
          {hasGroups ? (
            <>
              <FieldLabel label={isPast ? messages.pastList : messages.list} />
              <View className="overflow-hidden rounded-xl border border-border bg-card px-3">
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
