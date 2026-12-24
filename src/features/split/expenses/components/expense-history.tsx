import { View } from "react-native";
import { router } from "expo-router";
import { ExpenseRow } from "./expense-row";
import { Card } from "@/components/ui/card";
import { retryPage } from "@/lib/query-client";
import { Button } from "@/components/ui/button";
import type { SavedExpenseView } from "./saved-expense";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { ExpenseHistoryRow } from "./expense-history-row";
import { RetryNotice } from "@/components/ui/retry-notice";
import { formatMoney } from "@/features/split/shared/money";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { entryTitle } from "@/features/split/expenses/utils/payments";
import { CATEGORIES } from "@/features/split/expenses/expenses.constants";
import { ExpenseHistoryRowsSkeleton } from "./expense-history-rows-skeleton";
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
      <Card variant="list">
        <ExpenseRow
          icon={CATEGORIES.find((item) => item.key === entry.category)?.icon}
          title={entryTitle(entry.type, entry.title)}
          detail={entry.occurred_on + " · " + formatMoney(entry.total_minor, entry.currency)}
        />
      </Card>
      {query.isPending && (
        <SkeletonGroup>
          <ExpenseHistoryRowsSkeleton />
        </SkeletonGroup>
      )}
      {days.map((day) => (
        <View key={day.key} className="gap-space-sm">
          <FieldLabel label={day.label} />
          <Card variant="list">
            {day.items.map((event, index) => (
              <ExpenseHistoryRow
                key={event.id}
                event={event}
                isMine={event.actor_id === userId}
                hasDivider={index > 0}
              />
            ))}
          </Card>
        </View>
      ))}
      {query.isError && (
        <RetryNotice
          message={messages.historyError}
          isRetrying={query.isFetching}
          onRetry={() => retryPage(query)}
        />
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
