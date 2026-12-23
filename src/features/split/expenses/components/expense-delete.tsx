import { router, usePreventRemove } from "expo-router";
import { Button } from "@/components/ui/button";
import { FormScreen } from "@/components/ui/form-screen";
import { Notice } from "@/components/ui/notice";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import { useExpense } from "@/features/split/expenses/hooks/use-expenses";
import { useSaveEntry } from "@/features/split/expenses/hooks/use-save-entry";
import { setExpenseDeleted } from "@/features/split/expenses/services/expenses.service";
import { RECURRING_MESSAGES } from "@/features/split/recurring/recurring.messages";
import { ExpenseHeading } from "./expense-heading";
import type { SavedExpenseView } from "./saved-expense";
import { SavedExpenseSummary } from "./saved-expense-summary";
import { TrashBadge } from "./trash-badge";

export type ExpenseDeleteProps = Pick<SavedExpenseView, "entry" | "userId">;
export function ExpenseDelete({ entry, userId }: ExpenseDeleteProps) {
  const { refetch } = useExpense(entry.id);
  const { save, saving, error } = useSaveEntry(setExpenseDeleted, refetch);
  const allowLeaving = usePreventRemove(saving);
  const isRefund = entry.type === "refund";
  async function remove() {
    const id = await save({ expenseId: entry.id, revision: entry.revision, deleted: true });
    if (!id) return;
    allowLeaving();
    router.dismissTo({ pathname: "/split/expenses/[expenseId]", params: { expenseId: id } });
  }
  return (
    <FormScreen
      sensitive
      contentClassName="gap-4"
      action={{
        title: isRefund ? messages.deleteRefund : messages.deleteAction,
        variant: "danger",
        loading: saving,
        onPress: () => void remove(),
      }}
      actionHint={error ? <Notice message={error} /> : null}
    >
      <ExpenseHeading
        title={messages.deleteTitle}
        accent={isRefund ? messages.refundAccent : messages.expense}
      />
      <TrashBadge
        title={messages.removeTitle}
        accent={messages.removeAccent}
        hint={
          entry.split_recurring
            ? messages.deleteHint + " " + RECURRING_MESSAGES.deleteHint
            : messages.deleteHint
        }
      />
      <SavedExpenseSummary entry={entry} userId={userId} />
      <Button
        variant="link"
        title={messages.cancel}
        disabled={saving}
        onPress={() => router.back()}
      />
    </FormScreen>
  );
}
