import { useState, type ReactElement } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { FieldLabel } from "@/components/ui/field-label";
import {
  REVIEW_LIST_BATCH_SIZE,
  REVIEW_LIST_WINDOW_SIZE,
  REVIEW_PREVIEW_ROWS,
} from "@/features/statements/statements.constants";
import { STATEMENT_REVIEW_MESSAGES } from "@/features/statements/statements.messages";
import type { StatementTransaction } from "@/features/statements/statements.types";
import { StatementTransactionRow } from "./statement-transaction-row";

export type StatementTransactionListProps = {
  transactions: StatementTransaction[];
  header: ReactElement;
  footer: ReactElement;
};

export function StatementTransactionList({
  transactions,
  header,
  footer,
}: StatementTransactionListProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasMore = transactions.length > REVIEW_PREVIEW_ROWS;
  const visible = isExpanded ? transactions : transactions.slice(0, REVIEW_PREVIEW_ROWS);

  const listHeader = (
    <>
      {header}
      <View className="mt-6 flex-row items-center justify-between">
        <FieldLabel label={STATEMENT_REVIEW_MESSAGES.transactions} />
        {hasMore ? (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: isExpanded }}
            hitSlop={8}
            onPress={() => setIsExpanded((current) => !current)}
            className="active:opacity-70"
          >
            <Text className="font-body-medium text-sm text-foreground">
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
      contentContainerClassName="grow px-6 pt-6 pb-5"
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={listHeader}
      ListFooterComponent={footer}
      ListFooterComponentStyle={{ flexGrow: 1 }}
      data={visible}
      keyExtractor={(transaction) => transaction.id}
      renderItem={({ item }) => <StatementTransactionRow className="mt-3" transaction={item} />}
      // Expanding jumps from a few rows to hundreds: keep only nearby screens
      // rendered and add rows in small batches so the tap stays responsive.
      initialNumToRender={REVIEW_LIST_BATCH_SIZE}
      maxToRenderPerBatch={REVIEW_LIST_BATCH_SIZE}
      windowSize={REVIEW_LIST_WINDOW_SIZE}
      removeClippedSubviews
    />
  );
}
