import { router } from "expo-router";
import { ActivityIndicator, Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { Notice } from "@/components/ui/notice";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";
import { useFriendHistory } from "@/features/split/balances/hooks/use-balances";
import { money } from "@/features/split/balances/utils/format-balance";
import { entryTitle } from "@/features/split/expenses/utils/payments";
import { CompactRow } from "@/features/split/shared/compact-row";
import { formatDayMonth } from "@/utils/date";

export type FriendHistoryProps = { friendId: string };
export function FriendHistory({ friendId }: FriendHistoryProps) {
  const query = useFriendHistory(friendId);
  const expenses = query.data?.pages.flat();
  return (
    <View className="mt-3 gap-3">
      <FieldLabel label={messages.history} />
      {query.isPending && <ActivityIndicator className="text-accent" />}
      {query.isError && (
        <>
          <Notice message={messages.historyError} />
          <Button
            title={messages.retry}
            variant="link"
            loading={query.isFetching}
            onPress={() =>
              void (query.isFetchNextPageError ? query.fetchNextPage() : query.refetch())
            }
          />
        </>
      )}
      {expenses?.length === 0 && (
        <Text className="font-body text-muted-foreground">{messages.empty}</Text>
      )}
      {!!expenses?.length && (
        <View className="overflow-hidden rounded-xl border border-border bg-card px-3">
          {expenses.map((expense, index) => (
            <CompactRow
              key={expense.id}
              badge={
                <Text className="font-body-semibold text-xs text-accent">
                  {expense.title.slice(0, 1).toUpperCase()}
                </Text>
              }
              title={entryTitle(expense.type, expense.title)}
              detail={
                formatDayMonth(new Date(expense.occurred_on + "T12:00:00")) +
                " · " +
                (expense.group_name ?? messages.direct)
              }
              hasDivider={index > 0}
              onPress={() =>
                router.navigate({
                  pathname: "/split/expenses/[expenseId]",
                  params: { expenseId: expense.id },
                })
              }
            >
              <Text
                accessibilityLabel={
                  messages.expenseTotal + " " + money(expense.total_minor, expense.currency)
                }
                className="text-right font-body-semibold text-sm text-foreground"
              >
                {money(expense.total_minor, expense.currency)}
              </Text>
            </CompactRow>
          ))}
        </View>
      )}
      {query.hasNextPage && !query.isFetchNextPageError && (
        <Button
          title={messages.earlier}
          variant="link"
          loading={query.isFetchingNextPage}
          onPress={() => void query.fetchNextPage()}
        />
      )}
    </View>
  );
}
