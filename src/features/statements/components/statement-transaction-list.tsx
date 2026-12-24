import { useState, type ReactElement } from "react";
import { FieldLabel } from "@/components/ui/field-label";
import { useRowsAfterSlide } from "@/lib/use-rows-after-slide";
import { FlatList, Pressable, Text, View } from "react-native";
import { StatementTransactionRow } from "./statement-transaction-row";
import { STATEMENT_REVIEW_MESSAGES } from "@/features/statements/statements.messages";
import type { AppCategory, StatementTransaction } from "@/features/statements/statements.types";
import {
  TRANSACTION_LIST_BATCH_SIZE,
  TRANSACTION_LIST_WINDOW_SIZE,
} from "@/features/statements/statements.constants";

export type StatementTransactionListProps = {
  transactions: StatementTransaction[];
  header: ReactElement;
  footer: ReactElement;
  previewCount?: number;
  categoryOf: (transaction: StatementTransaction) => AppCategory | null;
  onPressTransaction?: (transaction: StatementTransaction) => void;
};

export function StatementTransactionList({
  transactions,
  header,
  footer,
  previewCount,
  categoryOf,
  onPressTransaction,
}: StatementTransactionListProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasMore = previewCount !== undefined && transactions.length > previewCount;
  const visible = hasMore && !isExpanded ? transactions.slice(0, previewCount) : transactions;
  const rows = useRowsAfterSlide(visible);

  const listHeader = (
    <>
      {header}
      <View className="mt-space-xl flex-row items-center justify-between">
        <FieldLabel label={STATEMENT_REVIEW_MESSAGES.transactions} />
        {hasMore ? (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: isExpanded }}
            hitSlop={8}
            onPress={() => setIsExpanded((current) => !current)}
            className="active:opacity-70"
          >
            <Text className="type-medium text-foreground">
              {isExpanded
                ? STATEMENT_REVIEW_MESSAGES.showFewer
                : STATEMENT_REVIEW_MESSAGES.viewAll(transactions.length)}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </>
  );

  return (
    <FlatList
      className="flex-1"
      contentContainerClassName="grow px-screen pt-screen-top pb-space-lg"
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={listHeader}
      ListFooterComponent={footer}
      ListFooterComponentStyle={{ flexGrow: 1 }}
      data={rows}
      keyExtractor={(transaction) => transaction.id}
      renderItem={({ item }) => {
        const category = categoryOf(item);
        return (
          <StatementTransactionRow
            className="mt-space-sm"
            transaction={item}
            category={category}
            onPress={category && onPressTransaction ? () => onPressTransaction(item) : undefined}
          />
        );
      }}
      initialNumToRender={TRANSACTION_LIST_BATCH_SIZE}
      maxToRenderPerBatch={TRANSACTION_LIST_BATCH_SIZE}
      windowSize={TRANSACTION_LIST_WINDOW_SIZE}
      removeClippedSubviews
    />
  );
}
