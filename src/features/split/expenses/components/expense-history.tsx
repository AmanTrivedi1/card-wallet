import { router } from "expo-router";
import { ExpenseRow } from "./expense-row";
import { retryPage } from "@/lib/query-client";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { ActivityIndicator, View } from "react-native";
import type { SavedExpenseView } from "./saved-expense";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { ExpenseHistoryRow } from "./expense-history-row";
import { formatMoney } from "@/features/split/shared/money";
import { ScreenHeader } from "@/components/ui/screen-header";
import { entryTitle } from "@/features/split/expenses/utils/payments";
import { CATEGORIES } from "@/features/split/expenses/expenses.constants";
import { groupByDay } from "@/features/split/expenses/utils/expense-history";
import { useExpenseHistory } from "@/features/split/expenses/hooks/use-expenses";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export type ExpenseHistoryProps = Pick<SavedExpenseView, "entry" | "userId">;
export function ExpenseHistory({ entry, userId }: ExpenseHistoryProps) {
  const query = useExpenseHistory(entry.id);
  const days = groupByDay(query.data?.pages.flat() ?? []);
  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-md"
      action={{ title: messages.viewCurrent, onPress: () => router.back() }}
    >
      <ScreenHeader back="/split" title={messages.historyTitle} accent={messages.historyAccent} />
      <View className="rounded-xl border border-border bg-card px-card">
        <ExpenseRow
          icon={CATEGORIES.find((item) => item.key === entry.category)?.icon}
          title={entryTitle(entry.type, entry.title)}
          detail={entry.occurred_on + " · " + formatMoney(entry.total_minor, entry.currency)}
        />
      </View>
      {query.isPending && <ActivityIndicator className="text-accent" />}
      {days.map((day) => (
        <View key={day.key} className="gap-space-sm">
          <FieldLabel label={day.label} />
          <View className="rounded-xl border border-border bg-card px-card">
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
            onPress={() => retryPage(query)}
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
