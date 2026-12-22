import { router } from "expo-router";
import { History, ReceiptText, Undo2 } from "lucide-react-native";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { Notice } from "@/components/ui/notice";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import { useRefunds } from "@/features/split/expenses/hooks/use-expenses";
import { formatAmount } from "@/features/split/expenses/utils/payments";
import { refundableShares } from "@/features/split/expenses/utils/refunds";
import { SETTLEMENT_MESSAGES } from "@/features/split/settlements/settlements.messages";
import { ExpenseHeading } from "./expense-heading";
import { ExpenseRow } from "./expense-row";
import type { SavedExpenseView } from "./saved-expense";
import { SavedExpenseSummary } from "./saved-expense-summary";

const LABELS = {
  purchase: { payers: messages.payers, shares: messages.participants },
  iou: { payers: messages.lender, shares: messages.borrower },
  refund: { payers: messages.receiver, shares: messages.shareCuts },
};

export type ExpenseDetailsProps = SavedExpenseView;
export function ExpenseDetails({
  entry,
  userId,
  members,
  nameOf,
  isStale,
  retry,
}: ExpenseDetailsProps) {
  const isRefund = entry.type === "refund";
  const refunds = useRefunds(entry.type === "purchase" ? entry.id : undefined);
  const { split_expense_payers: payments, split_expense_shares: shares } = entry;
  const { kind, creator_id: ownerId } = entry.split_ledgers;
  const canChange = kind === "group" ? !!ownerId : members.length === 2;
  const refundable =
    refunds.data &&
    refundableShares(
      entry,
      refunds.data,
      members.map((member) => member.id),
    );
  const method = isRefund ? messages.refund : messages.labels[entry.method];
  const params = { expenseId: entry.id };
  const originalId = entry.original_expense_id;
  const friend = members.find((member) => member.id !== userId);

  return (
    <FormScreen
      sensitive
      contentClassName="gap-4"
      action={{
        title: SETTLEMENT_MESSAGES.settle,
        onPress: () =>
          router.navigate({
            pathname: "/split/settlements/choose",
            params: kind === "group" ? { groupId: entry.ledger_id } : { friendId: friend?.id },
          }),
      }}
      secondaryAction={
        canChange && !isRefund
          ? {
              title: messages.editAction,
              onPress: () =>
                router.navigate({ pathname: "/split/expenses/edit/[expenseId]", params }),
            }
          : undefined
      }
    >
      <ExpenseHeading
        title={isRefund ? messages.refundPrefix : messages.expense + " "}
        accent={messages.details}
      />
      {isStale && (
        <>
          <Notice message={messages.refreshError} />
          <Button variant="link" title={messages.retry} onPress={retry} />
        </>
      )}
      <SavedExpenseSummary entry={entry} userId={userId} />
      <Text className="font-body text-sm text-muted-foreground">
        {messages.categories[entry.category]} · {entry.type === "iou" ? messages.iou : method}
      </Text>
      {entry.note ? <Text className="font-body text-md text-foreground">{entry.note}</Text> : null}
      <FieldLabel label={LABELS[entry.type].payers} />
      <View className="rounded-xl border border-border bg-card px-4">
        {payments.map((item) => (
          <ExpenseRow
            key={item.id}
            title={nameOf(item.member_id)}
            detail={formatAmount(item.amount_minor)}
          />
        ))}
      </View>
      <FieldLabel label={LABELS[entry.type].shares} />
      <View className="rounded-xl border border-border bg-card px-4">
        {shares.map((item) => (
          <ExpenseRow
            key={item.id}
            title={nameOf(item.member_id)}
            detail={formatAmount(item.amount_minor)}
          />
        ))}
      </View>
      {!!refunds.data?.length && (
        <>
          <FieldLabel label={messages.refunds} />
          <View className="rounded-xl border border-border bg-card px-4">
            {refunds.data.map((refund) => (
              <ExpenseRow
                key={refund.id}
                icon={Undo2}
                title={formatAmount(refund.total_minor)}
                detail={refund.occurred_on}
                onPress={() =>
                  router.push({
                    pathname: "/split/expenses/[expenseId]",
                    params: { expenseId: refund.id },
                  })
                }
              />
            ))}
          </View>
        </>
      )}
      <View className="rounded-xl border border-border bg-card px-4">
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
        {canChange && !!refundable?.length && (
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
          icon={History}
          title={messages.editHistory}
          onPress={() =>
            router.navigate({ pathname: "/split/expenses/history/[expenseId]", params })
          }
        />
      </View>
      {isRefund && canChange && (
        <Button
          variant="destructive"
          title={messages.deleteRefund}
          onPress={() =>
            router.navigate({ pathname: "/split/expenses/delete/[expenseId]", params })
          }
        />
      )}
    </FormScreen>
  );
}
