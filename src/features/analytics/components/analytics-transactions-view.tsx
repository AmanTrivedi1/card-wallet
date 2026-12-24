import { FlatList } from "react-native";
import { formatDayMonth } from "@/utils/date";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { FieldLabel } from "@/components/ui/field-label";
import { AnalyticsLoadState } from "./analytics-load-state";
import { SearchHeader } from "@/components/ui/search-header";
import { FilterButton } from "@/components/ui/filter-button";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRowsAfterSlide } from "@/lib/use-rows-after-slide";
import { TransactionsSkeleton } from "./transactions-skeleton";
import { getCardLabel } from "@/features/cards/utils/card-format";
import { searchIllustration } from "@/components/ui/illustrations";
import { TransactionsFilterSheet } from "./transactions-filter-sheet";
import { toLocalDate } from "@/features/statements/utils/statement-date";
import { CardRefreshNotice } from "@/features/cards/components/card-refresh-notice";
import { StatementTransactionRow } from "@/features/statements/components/statement-transaction-row";
import { ANALYTICS_TRANSACTIONS_MESSAGES as messages } from "@/features/analytics/analytics.messages";
import type { AnalyticsTransactionsState } from "@/features/analytics/hooks/use-analytics-transactions";
import {
  TRANSACTION_LIST_BATCH_SIZE,
  TRANSACTION_LIST_WINDOW_SIZE,
} from "@/features/statements/statements.constants";

export type AnalyticsTransactionsViewProps = {
  history: AnalyticsTransactionsState;
};

export function AnalyticsTransactionsView({ history }: AnalyticsTransactionsViewProps) {
  const rows = useRowsAfterSlide(history.items);
  const cardOf = (cardId: string) => history.cards.find((card) => card.id === cardId);

  const header = (
    <>
      <SearchHeader
        back="/analytics"
        title={messages.titleStart}
        accent={messages.titleAccent}
        placeholder={messages.search}
        search={history.search}
        onSearch={history.setSearch}
        summary={history.summary}
        onClearFilters={history.isFiltered && !history.isEmpty ? history.clearFilters : undefined}
        action={
          <FilterButton
            value={history.summary ?? undefined}
            isActive={history.isFiltered}
            onPress={history.openFilters}
          />
        }
      />
      {history.isRefetchError ? (
        <CardRefreshNotice isRetrying={history.isRetrying} onRetry={history.retry} />
      ) : null}
      {history.isEmpty ? (
        <EmptyState
          className="mt-space-xl"
          illustration={searchIllustration}
          title={messages.emptyTitle}
          accent={messages.emptyAccent}
          description={messages.empty}
        >
          {history.hasSearchOrFilter && (
            <Button title={messages.clear} onPress={history.clearAll} />
          )}
        </EmptyState>
      ) : null}
    </>
  );

  if (history.isLoading || history.hasFailed) {
    return (
      <SafeAreaView
        className="flex-1 bg-background px-screen pt-screen-top"
        edges={["top", "bottom"]}
      >
        <SearchHeader
          back="/analytics"
          title={messages.titleStart}
          accent={messages.titleAccent}
          placeholder={messages.search}
          search={history.search}
          action={<FilterButton />}
        />
        <AnalyticsLoadState
          isLoading={history.isLoading}
          skeleton={<TransactionsSkeleton />}
          onRetry={history.retry}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <FlatList
        className="flex-1"
        contentContainerClassName="px-screen pt-screen-top pb-space-3xl"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={header}
        data={rows}
        keyExtractor={(item) => item.key}
        renderItem={({ item }) => {
          if (item.type === "date") {
            return (
              <FieldLabel
                className="mt-space-xl mb-space-2xs"
                label={formatDayMonth(toLocalDate(item.date))}
              />
            );
          }
          const card = cardOf(item.transaction.cardId);
          return (
            <StatementTransactionRow
              className="mt-space-xs"
              transaction={item.transaction}
              category={item.transaction.appCategory}
              leadingDetail={card ? getCardLabel(card) : undefined}
            />
          );
        }}
        initialNumToRender={TRANSACTION_LIST_BATCH_SIZE}
        maxToRenderPerBatch={TRANSACTION_LIST_BATCH_SIZE}
        windowSize={TRANSACTION_LIST_WINDOW_SIZE}
        removeClippedSubviews
      />
      {history.isFiltering && <TransactionsFilterSheet history={history} />}
    </SafeAreaView>
  );
}
