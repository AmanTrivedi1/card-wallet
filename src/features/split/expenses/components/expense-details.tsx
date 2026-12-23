import { router } from "expo-router";
import { Text, View } from "react-native";
import { ExpenseRow } from "./expense-row";
import { ExpenseLinks } from "./expense-links";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Repeat, Undo2 } from "lucide-react-native";
import type { SavedExpenseView } from "./saved-expense";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { RetryNotice } from "@/components/ui/retry-notice";
import { formatMoney } from "@/features/split/shared/money";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SavedExpenseSummary } from "./saved-expense-summary";
import { formatBillDate } from "@/features/split/recurring/utils/bill-dates";
import { useExpenseActions } from "@/features/split/expenses/hooks/use-expenses";
import { RECURRING_MESSAGES } from "@/features/split/recurring/recurring.messages";
import { SETTLEMENT_MESSAGES } from "@/features/split/settlements/settlements.messages";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

const LABELS = {
  purchase: { payers: messages.payers, shares: messages.participants },
  iou: { payers: messages.lender, shares: messages.borrower },
  refund: { payers: messages.receiver, shares: messages.shareCuts },
};

export type ExpenseDetailsProps = SavedExpenseView;
export function ExpenseDetails(props: ExpenseDetailsProps) {
  const { entry, userId, hasDeparted, nameOf, isStale, isRetrying, retry } = props;
  const actions = useExpenseActions(props);
  const isRefund = entry.type === "refund";
  const {
    split_expense_payers: payments,
    split_expense_shares: shares,
    split_recurring: repeat,
  } = entry;
  const method = isRefund ? messages.refund : messages.labels[entry.method];
  const params = { expenseId: entry.id };

  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-md"
      action={
        actions.canSettle
          ? {
              title: SETTLEMENT_MESSAGES.settle,
              onPress: () =>
                router.navigate({
                  pathname: "/split/settlements/choose",
                  params: actions.settleScope,
                }),
            }
          : undefined
      }
      secondaryAction={
        actions.canEdit
          ? {
              title: messages.editAction,
              onPress: () =>
                router.navigate({ pathname: "/split/expenses/edit/[expenseId]", params }),
            }
          : undefined
      }
    >
      <ScreenHeader
        back="/split"
        title={isRefund ? messages.refundPrefix : messages.expense + " "}
        accent={messages.details}
      />
      {isStale && (
        <RetryNotice message={messages.refreshError} isRetrying={isRetrying} onRetry={retry} />
      )}
      {actions.canSettle && hasDeparted && <Notice message={messages.rejections.departed} />}
      <SavedExpenseSummary entry={entry} userId={userId} />
      <Text className="type-description text-muted-foreground">
        {messages.categories[entry.category]} · {entry.type === "iou" ? messages.iou : method}
      </Text>
      {entry.note ? <Text className="type-body text-foreground">{entry.note}</Text> : null}
      {repeat && (
        <View className="rounded-xl border border-border bg-card px-card">
          <ExpenseRow
            icon={Repeat}
            title={RECURRING_MESSAGES.frequencies[repeat.frequency]}
            detail={RECURRING_MESSAGES.nextOn(formatBillDate(repeat.next_on))}
          />
        </View>
      )}
      <FieldLabel label={LABELS[entry.type].payers} />
      <View className="rounded-xl border border-border bg-card px-card">
        {payments.map((item) => (
          <ExpenseRow
            key={item.id}
            title={nameOf(item.member_id)}
            detail={formatMoney(item.amount_minor, entry.currency)}
          />
        ))}
      </View>
      <FieldLabel label={LABELS[entry.type].shares} />
      <View className="rounded-xl border border-border bg-card px-card">
        {shares.map((item) => (
          <ExpenseRow
            key={item.id}
            title={nameOf(item.member_id)}
            detail={formatMoney(item.amount_minor, entry.currency)}
          />
        ))}
      </View>
      {actions.refunds.length > 0 && (
        <>
          <FieldLabel label={messages.refunds} />
          <View className="rounded-xl border border-border bg-card px-card">
            {actions.refunds.map((refund) => (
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
      <ExpenseLinks entry={entry} canRefund={actions.canRefund} />
      {actions.canDeleteRefund && (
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
