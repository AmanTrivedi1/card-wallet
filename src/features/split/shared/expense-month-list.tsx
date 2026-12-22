import type { ReactElement } from "react";
import { ActivityIndicator, FlatList, Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import { formatMonth, startsMonth } from "./expense-month";

type DatedItem = { id: string; occurred_on: string };
type PagedQuery = {
  isPending: boolean;
  isError: boolean;
  isFetching: boolean;
  isFetchNextPageError: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  refetch: () => Promise<unknown>;
  fetchNextPage: () => Promise<unknown>;
};

export type ExpenseMonthListProps<T extends DatedItem> = {
  /** Includes the title of the first month. */
  header: ReactElement;
  /** Leave out to show the header alone. */
  query?: PagedQuery;
  expenses: T[];
  emptyMessage: string;
  errorMessage: string;
  renderExpense: (expense: T) => ReactElement;
};

/** Expenses, newest first, with a title for each later month. */
export function ExpenseMonthList<T extends DatedItem>({
  header,
  query,
  expenses,
  emptyMessage,
  errorMessage,
  renderExpense,
}: ExpenseMonthListProps<T>) {
  return (
    <FlatList
      data={query ? expenses : []}
      ListHeaderComponent={header}
      contentContainerClassName="pb-28"
      keyboardShouldPersistTaps="handled"
      onEndReached={() => {
        if (query?.hasNextPage && !query.isFetching && !query.isError) void query.fetchNextPage();
      }}
      keyExtractor={(item) => item.id}
      renderItem={({ item, index }) => (
        <>
          {startsMonth(expenses, index) && (
            <Text
              accessibilityRole="header"
              className="mx-4 pt-5 pb-2 font-display text-xl text-foreground"
            >
              {formatMonth(item.occurred_on)}
            </Text>
          )}
          {renderExpense(item)}
        </>
      )}
      ListEmptyComponent={
        query?.isPending ? (
          <ActivityIndicator className="my-6 text-accent" />
        ) : query && !query.isError ? (
          <Text className="p-4 font-body text-muted-foreground">{emptyMessage}</Text>
        ) : undefined
      }
      ListFooterComponent={
        query && (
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
                title={messages.earlier}
                loading={query.isFetchingNextPage}
                onPress={() => void query.fetchNextPage()}
              />
            ) : null}
          </View>
        )
      }
    />
  );
}
