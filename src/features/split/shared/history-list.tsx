import type { ReactElement } from "react";
import { ActivityIndicator, FlatList, Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import { isOutdated } from "@/lib/query-client";
import { formatMonth, startsMonth } from "./expense-month";

// Keep only rows near the screen mounted, so a long history scrolls smoothly.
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
  /** Includes the title of the first month when items have a date. */
  header: ReactElement;
  query: PagedQuery;
  items: T[];
  emptyMessage: string;
  errorMessage: string;
  moreLabel?: string;
  renderItem: (item: T) => ReactElement;
};

/** A paged history, newest first, with a title for each later month of dated items. */
export function HistoryList<T extends HistoryItem>({
  header,
  query,
  items,
  emptyMessage,
  errorMessage,
  moreLabel = messages.earlier,
  renderItem,
}: HistoryListProps<T>) {
  const isLoading = isOutdated(query);
  return (
    <FlatList
      data={isLoading ? [] : items}
      windowSize={WINDOW_SIZE}
      ListHeaderComponent={header}
      contentContainerClassName="pb-28"
      keyboardShouldPersistTaps="handled"
      onEndReached={() => {
        if (query.hasNextPage && !query.isFetching && !query.isError) void query.fetchNextPage();
      }}
      keyExtractor={(item) => item.id}
      renderItem={({ item, index }) => (
        <>
          {item.occurred_on && startsMonth(items, index) ? (
            <Text
              accessibilityRole="header"
              className="mx-4 pt-5 pb-2 font-display text-xl text-foreground"
            >
              {formatMonth(item.occurred_on)}
            </Text>
          ) : null}
          {renderItem(item)}
        </>
      )}
      ListEmptyComponent={
        isLoading ? (
          <ActivityIndicator className="my-6 text-accent" />
        ) : !query.isError ? (
          <Text className="p-4 font-body text-muted-foreground">{emptyMessage}</Text>
        ) : undefined
      }
      ListFooterComponent={
        <View className="mx-4 mt-3">
          {query.isError ? (
            <>
              <Notice message={errorMessage} />
              <Button
                title={messages.retry}
                variant="link"
                loading={query.isFetching}
                onPress={() =>
                  void (query.isFetchNextPageError ? query.fetchNextPage() : query.refetch())
                }
              />
            </>
          ) : query.hasNextPage ? (
            <Button
              variant="link"
              title={moreLabel}
              loading={query.isFetchingNextPage}
              onPress={() => void query.fetchNextPage()}
            />
          ) : null}
        </View>
      }
    />
  );
}
