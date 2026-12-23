import type { ReactElement } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { isOutdated, retryPage } from "@/lib/query-client";
import { formatMonth, startsMonth } from "./expense-month";
import { SHARED_MESSAGES as messages } from "./shared.messages";
import { ActivityIndicator, FlatList, Text, View } from "react-native";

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
  header: ReactElement;
  query: PagedQuery;
  items: T[];
  empty: string | ReactElement;
  errorMessage: string;
  moreLabel?: string;
  renderItem: (item: T) => ReactElement;
};

export function HistoryList<T extends HistoryItem>({
  header,
  query,
  items,
  empty,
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
      contentContainerClassName="pb-list-end"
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
              className="mx-space-md pt-space-lg pb-space-xs type-section text-foreground"
            >
              {formatMonth(item.occurred_on)}
            </Text>
          ) : null}
          {renderItem(item)}
        </>
      )}
      ListEmptyComponent={
        isLoading ? (
          <ActivityIndicator className="my-space-xl text-accent" />
        ) : query.isError ? undefined : typeof empty === "string" ? (
          <Text className="p-space-md type-description text-muted-foreground">{empty}</Text>
        ) : (
          empty
        )
      }
      ListFooterComponent={
        <View className="mx-space-md mt-space-sm">
          {query.isError ? (
            <>
              <Notice message={errorMessage} />
              <Button
                title={messages.retry}
                variant="link"
                loading={query.isFetching}
                onPress={() => retryPage(query)}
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
