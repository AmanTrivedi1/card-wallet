import { Button } from "@/components/ui/button";
import { FlatList, Text, View } from "react-native";
import { RetryNotice } from "@/components/ui/retry-notice";
import { isOutdated, retryPage } from "@/lib/query-client";
import { formatMonth, startsMonth } from "./expense-month";
import { useEffect, useRef, type ReactElement } from "react";
import { SHARED_MESSAGES as messages } from "./shared.messages";
import { usePullToRefresh } from "@/components/ui/use-pull-to-refresh";

const WINDOW_SIZE = 5;

type HistoryItem = { id: string; occurred_on?: string };
type PagedQuery = {
  isStale: boolean;
  isFetchedAfterMount: boolean;
  isError: boolean;
  isFetching: boolean;
  isFetchNextPageError: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  refetch: () => Promise<unknown>;
  fetchNextPage: () => Promise<unknown>;
};

export type HistoryListProps<T extends HistoryItem> = {
  header: ReactElement;
  query: PagedQuery;
  items: T[];
  empty: ReactElement;
  skeleton: ReactElement;
  errorMessage: string;
  moreLabel?: string;
  moreSkeleton?: ReactElement;
  savedId?: string;
  onRefresh?: () => Promise<unknown>;
  /** A heading above the first item of each group. Without it, dated items are grouped by month. */
  groupOf?: (item: T) => string;
  renderItem: (item: T) => ReactElement;
};

export function HistoryList<T extends HistoryItem>({
  header,
  query,
  items,
  empty,
  skeleton,
  errorMessage,
  moreLabel = messages.earlier,
  moreSkeleton,
  savedId,
  onRefresh,
  groupOf,
  renderItem,
}: HistoryListProps<T>) {
  const list = useRef<FlatList<T>>(null);
  const refreshControl = usePullToRefresh(onRefresh);
  const isLoading = isOutdated(query);
  const isRefreshError = items.length > 0 && !query.isFetchNextPageError;
  const headingAt = (item: T, index: number) => {
    if (!groupOf)
      return item.occurred_on && startsMonth(items, index) ? formatMonth(item.occurred_on) : null;
    const group = groupOf(item);
    return index > 0 && groupOf(items[index - 1]) === group ? null : group;
  };
  useEffect(() => {
    if (savedId) list.current?.scrollToOffset({ offset: 0, animated: false });
  }, [savedId]);
  return (
    <FlatList
      ref={list}
      refreshControl={refreshControl}
      data={isLoading ? [] : items}
      windowSize={WINDOW_SIZE}
      ListHeaderComponent={header}
      contentContainerClassName="px-screen pt-screen-top pb-list-end"
      keyboardShouldPersistTaps="handled"
      onEndReached={() => {
        if (query.hasNextPage && !query.isFetching && !query.isError) void query.fetchNextPage();
      }}
      keyExtractor={(item) => item.id}
      renderItem={({ item, index }) => {
        const heading = headingAt(item, index);
        return (
          <>
            {heading ? (
              <Text
                accessibilityRole="header"
                className="pt-space-lg pb-space-xs type-section text-foreground"
              >
                {heading}
              </Text>
            ) : null}
            {renderItem(item)}
          </>
        );
      }}
      ListEmptyComponent={isLoading ? skeleton : query.isError ? undefined : empty}
      ListFooterComponent={
        <View className={moreSkeleton ? undefined : "mt-space-sm"}>
          {query.isError ? (
            <RetryNotice
              isFirstLoad={!items.length}
              message={isRefreshError ? messages.refreshError : errorMessage}
              isRetrying={query.isFetching}
              onRetry={() => retryPage(query)}
            />
          ) : query.hasNextPage ? (
            (moreSkeleton ?? (
              <Button
                variant="link"
                title={moreLabel}
                loading={query.isFetchingNextPage}
                onPress={() => void query.fetchNextPage()}
              />
            ))
          ) : null}
        </View>
      }
    />
  );
}
