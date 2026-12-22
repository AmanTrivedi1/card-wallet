import { router } from "expo-router";
import { Repeat, Undo2 } from "lucide-react-native";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { Notice } from "@/components/ui/notice";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import { useRefunds } from "@/features/split/expenses/hooks/use-expenses";
import { refundableShares } from "@/features/split/expenses/utils/refunds";
import { RECURRING_MESSAGES } from "@/features/split/recurring/recurring.messages";
import { formatBillDate } from "@/features/split/recurring/utils/bill-dates";
import { SETTLEMENT_MESSAGES } from "@/features/split/settlements/settlements.messages";
import { formatMoney } from "@/features/split/shared/money";
import { ExpenseHeading } from "./expense-heading";
import { ExpenseLinks } from "./expense-links";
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
  hasDeparted,
  nameOf,
  isStale,
  retry,
}: ExpenseDetailsProps) {
  const isRefund = entry.type === "refund";
  const refunds = useRefunds(entry.type === "purchase" ? entry.id : undefined);
  const {
    split_expense_payers: payments,
    split_expense_shares: shares,
    split_recurring: repeat,
  } = entry;
  const { kind, archived_at: deletedGroupAt } = entry.split_ledgers;
  const isOpen = !deletedGroupAt && (kind === "group" || members.length === 2);
  const canChange = isOpen && !hasDeparted;
  const refundable =
    refunds.data &&
    refundableShares(
      entry,
      refunds.data,
      members.map((member) => member.id),
    );
  const method = isRefund ? messages.refund : messages.labels[entry.method];
  const params = { expenseId: entry.id };
  const friend = members.find((member) => member.id !== userId);

  return (
    <FormScreen
      sensitive
      contentClassName="gap-4"
      action={
        isOpen
          ? {
              title: SETTLEMENT_MESSAGES.settle,
              onPress: () =>
                router.navigate({
                  pathname: "/split/settlements/choose",
                  params:
                    kind === "group" ? { groupId: entry.ledger_id } : { friendId: friend?.id },
                }),
            }
          : undefined
      }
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
      {isOpen && hasDeparted && <Notice message={messages.rejections.departed} />}
      <SavedExpenseSummary entry={entry} userId={userId} />
      <Text className="font-body text-sm text-muted-foreground">
        {messages.categories[entry.category]} · {entry.type === "iou" ? messages.iou : method}
      </Text>
      {entry.note ? <Text className="font-body text-md text-foreground">{entry.note}</Text> : null}
      {repeat && (
        <View className="rounded-xl border border-border bg-card px-4">
          <ExpenseRow
            icon={Repeat}
            title={RECURRING_MESSAGES.frequencies[repeat.frequency]}
            detail={RECURRING_MESSAGES.nextOn(formatBillDate(repeat.next_on))}
          />
        </View>
      )}
      <FieldLabel label={LABELS[entry.type].payers} />
      <View className="rounded-xl border border-border bg-card px-4">
        {payments.map((item) => (
          <ExpenseRow
            key={item.id}
            title={nameOf(item.member_id)}
            detail={formatMoney(item.amount_minor, entry.currency)}
          />
        ))}
      </View>
      <FieldLabel label={LABELS[entry.type].shares} />
      <View className="rounded-xl border border-border bg-card px-4">
        {shares.map((item) => (
          <ExpenseRow
            key={item.id}
            title={nameOf(item.member_id)}
            detail={formatMoney(item.amount_minor, entry.currency)}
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
                title={formatMoney(refund.total_minor, entry.currency)}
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
      <ExpenseLinks entry={entry} canRefund={canChange && !!refundable?.length} />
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
