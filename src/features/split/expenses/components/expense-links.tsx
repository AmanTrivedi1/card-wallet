import { View } from "react-native";
import { router } from "expo-router";
import { ExpenseRow } from "./expense-row";
import type { Expense } from "@/features/split/expenses/expenses.schemas";
import { History, MessageCircle, ReceiptText, Undo2 } from "lucide-react-native";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export type ExpenseLinksProps = { entry: Expense; canRefund: boolean };
export function ExpenseLinks({ entry, canRefund }: ExpenseLinksProps) {
  const params = { expenseId: entry.id };
  const originalId = entry.original_expense_id;
  return (
    <View className="rounded-xl border border-border bg-card px-card">
      {originalId && (
        <ExpenseRow
          icon={ReceiptText}
          title={messages.original}
          onPress={() =>
            router.push({
              pathname: "/split/expenses/[expenseId]",
              params: { expenseId: originalId },
            })
          }
        />
      )}
      {canRefund && (
        <ExpenseRow
          icon={Undo2}
          title={messages.recordRefund}
          detail={messages.refundHint}
          onPress={() =>
            router.navigate({ pathname: "/split/expenses/refund/[expenseId]", params })
          }
        />
      )}
      <ExpenseRow
        icon={MessageCircle}
        title={messages.comments}
        detail={messages.commentsHint}
        onPress={() =>
          router.navigate({ pathname: "/split/expenses/comments/[expenseId]", params })
        }
      />
      <ExpenseRow
        icon={History}
        title={messages.editHistory}
        onPress={() => router.navigate({ pathname: "/split/expenses/history/[expenseId]", params })}
      />
    </View>
  );
}
