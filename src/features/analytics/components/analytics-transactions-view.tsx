import { useState } from "react";
import { Input } from "@/components/ui/input";
import { formatDayMonth } from "@/utils/date";
import { PeriodButton } from "./period-button";
import { FlatList, Text, View } from "react-native";
import { FieldLabel } from "@/components/ui/field-label";
import { SelectSheet } from "@/components/ui/select-sheet";
import { AnalyticsLoadState } from "./analytics-load-state";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SafeAreaView } from "react-native-safe-area-context";
import { TransactionsSkeleton } from "./transactions-skeleton";
import { getCardLabel } from "@/features/cards/utils/card-format";
import { toLocalDate } from "@/features/statements/utils/statement-date";
import { periodId, periodLabel } from "@/features/analytics/utils/periods";
import { APP_CATEGORY_LABELS } from "@/features/statements/statements.messages";
import { CardRefreshNotice } from "@/features/cards/components/card-refresh-notice";
import { StatementTransactionRow } from "@/features/statements/components/statement-transaction-row";
import type { AnalyticsTransactionsState } from "@/features/analytics/hooks/use-analytics-transactions";
import {
  APP_CATEGORIES,
  TRANSACTION_LIST_BATCH_SIZE,
  TRANSACTION_LIST_WINDOW_SIZE,
} from "@/features/statements/statements.constants";
import {
  ANALYTICS_MESSAGES,
  ANALYTICS_TRANSACTIONS_MESSAGES,
  BREAKDOWN_MESSAGES,
  CARD_ANALYTICS_MESSAGES,
} from "@/features/analytics/analytics.messages";

const ALL_ID = "all";

type OpenSheet = "period" | "card" | "category" | null;

export type AnalyticsTransactionsViewProps = {
  history: AnalyticsTransactionsState;
};

export function AnalyticsTransactionsView({ history }: AnalyticsTransactionsViewProps) {
  const [openSheet, setOpenSheet] = useState<OpenSheet>(null);
  const { period } = history;
  const closeSheet = () => setOpenSheet(null);
  const cardOf = (cardId: string) => history.cards.find((card) => card.id === cardId);
  const selectedCard = history.cardId ? cardOf(history.cardId) : undefined;

  const header = (
    <>
      <ScreenHeader
        back="/analytics"
        title={ANALYTICS_TRANSACTIONS_MESSAGES.titleStart}
        accent={ANALYTICS_TRANSACTIONS_MESSAGES.titleAccent}
      />
      {history.isRefetchError ? (
        <CardRefreshNotice isRetrying={history.isRetrying} onRetry={history.retry} />
      ) : null}
      <Input
        className="mt-space-lg"
        value={history.search}
        onChangeText={history.setSearch}
        placeholder={ANALYTICS_TRANSACTIONS_MESSAGES.search}
        accessibilityLabel={ANALYTICS_TRANSACTIONS_MESSAGES.search}
        autoCorrect={false}
        returnKeyType="search"
      />
      {period ? (
        <PeriodButton
          isOutlined
          className="mt-space-sm justify-between"
          label={periodLabel(period)}
          accessibilityHint={CARD_ANALYTICS_MESSAGES.choosePeriod}
          onPress={() => setOpenSheet("period")}
        />
      ) : null}
      <View className="mt-space-sm flex-row gap-space-sm">
        <PeriodButton
          isOutlined
          className="flex-1 justify-between"
          label={selectedCard ? getCardLabel(selectedCard) : ANALYTICS_MESSAGES.allCards}
          accessibilityHint={BREAKDOWN_MESSAGES.chooseCard}
          onPress={() => setOpenSheet("card")}
        />
        <PeriodButton
          isOutlined
          className="flex-1 justify-between"
          label={
            history.category
              ? APP_CATEGORY_LABELS[history.category]
              : ANALYTICS_TRANSACTIONS_MESSAGES.allCategories
          }
          accessibilityHint={ANALYTICS_TRANSACTIONS_MESSAGES.chooseCategory}
          onPress={() => setOpenSheet("category")}
        />
      </View>
      {history.isEmpty ? (
        <Text className="mt-space-3xl type-caption text-muted-foreground">
          {ANALYTICS_TRANSACTIONS_MESSAGES.empty}
        </Text>
      ) : null}
    </>
  );

  if (history.isLoading || history.hasFailed) {
    return (
      <SafeAreaView
        className="flex-1 bg-background px-screen pt-screen-top"
        edges={["top", "bottom"]}
      >
        <ScreenHeader
          back="/analytics"
          title={ANALYTICS_TRANSACTIONS_MESSAGES.titleStart}
          accent={ANALYTICS_TRANSACTIONS_MESSAGES.titleAccent}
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
        data={history.items}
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

      <SelectSheet
        isOpen={openSheet === "period"}
        title={CARD_ANALYTICS_MESSAGES.choosePeriod}
        options={history.monthOptions.map((option) => ({ id: option.id, label: option.label }))}
        selectedId={period ? periodId(period) : null}
        onSelect={(id) => {
          const option = history.monthOptions.find((candidate) => candidate.id === id);
          if (option) {
            history.selectPeriod(option.period);
          }
        }}
        onClose={closeSheet}
      />
      <SelectSheet
        isOpen={openSheet === "card"}
        title={BREAKDOWN_MESSAGES.chooseCard}
        options={[
          { id: ALL_ID, label: ANALYTICS_MESSAGES.allCards },
          ...history.cards.map((card) => ({ id: card.id, label: getCardLabel(card) })),
        ]}
        selectedId={history.cardId ?? ALL_ID}
        onSelect={(id) => history.selectCard(id === ALL_ID ? null : id)}
        onClose={closeSheet}
      />
      <SelectSheet
        isOpen={openSheet === "category"}
        title={ANALYTICS_TRANSACTIONS_MESSAGES.chooseCategory}
        options={[
          { id: ALL_ID, label: ANALYTICS_TRANSACTIONS_MESSAGES.allCategories },
          ...APP_CATEGORIES.map((category) => ({
            id: category,
            label: APP_CATEGORY_LABELS[category],
          })),
        ]}
        selectedId={history.category ?? ALL_ID}
        onSelect={(id) =>
          history.selectCategory(APP_CATEGORIES.find((category) => category === id) ?? null)
        }
        onClose={closeSheet}
      />
    </SafeAreaView>
  );
}
