import { router } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { Notice } from "@/components/ui/notice";
import { CATEGORIES } from "@/features/split/expenses/expenses.constants";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import { useExpenseHistory } from "@/features/split/expenses/hooks/use-expenses";
import { groupByDay } from "@/features/split/expenses/utils/expense-history";
import { entryTitle } from "@/features/split/expenses/utils/payments";
import { formatMoney } from "@/features/split/shared/money";
import { ExpenseHeading } from "./expense-heading";
import { ExpenseHistoryRow } from "./expense-history-row";
import { ExpenseRow } from "./expense-row";
import type { SavedExpenseView } from "./saved-expense";

export type ExpenseHistoryProps = Pick<SavedExpenseView, "entry" | "userId">;
export function ExpenseHistory({ entry, userId }: ExpenseHistoryProps) {
  const query = useExpenseHistory(entry.id);
  const days = groupByDay(query.data?.pages.flat() ?? []);
  return (
    <FormScreen
      sensitive
      contentClassName="gap-4"
      action={{ title: messages.viewCurrent, onPress: () => router.back() }}
    >
      <ExpenseHeading title={messages.historyTitle} accent={messages.historyAccent} />
      <View className="rounded-xl border border-border bg-card px-4">
        <ExpenseRow
          icon={CATEGORIES.find((item) => item.key === entry.category)?.icon}
          title={entryTitle(entry.type, entry.title)}
          detail={entry.occurred_on + " · " + formatMoney(entry.total_minor, entry.currency)}
        />
      </View>
      {query.isPending && <ActivityIndicator className="text-accent" />}
      {days.map((day) => (
        <View key={day.key} className="gap-3">
          <FieldLabel label={day.label} />
          <View className="rounded-xl border border-border bg-card px-4">
            {day.items.map((event, index) => (
              <ExpenseHistoryRow
                key={event.id}
                event={event}
                isMine={event.actor_id === userId}
                hasDivider={index > 0}
              />
            ))}
          </View>
        </View>
      ))}
      {query.isError && (
        <>
          <Notice message={messages.historyError} />
          <Button
            variant="link"
            title={messages.retry}
            loading={query.isFetching}
            onPress={() =>
              void (query.isFetchNextPageError ? query.fetchNextPage() : query.refetch())
            }
          />
        </>
      )}
      {query.hasNextPage && !query.isFetchNextPageError && (
        <Button
          variant="link"
          title={messages.moreHistory}
          loading={query.isFetchingNextPage}
          onPress={() => void query.fetchNextPage()}
        />
      )}
    </FormScreen>
  );
}
