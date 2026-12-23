import { Trash2 } from "lucide-react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { router, usePreventRemove } from "expo-router";
import type { SavedExpenseView } from "./saved-expense";
import { FormScreen } from "@/components/ui/form-screen";
import { StatusBadge } from "@/components/ui/status-badge";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SavedExpenseSummary } from "./saved-expense-summary";
import { RECURRING_MESSAGES } from "@/features/split/recurring/recurring.messages";
import { useSetExpenseDeleted } from "@/features/split/expenses/hooks/use-expenses";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export type ExpenseDeleteProps = Pick<SavedExpenseView, "entry" | "userId">;
export function ExpenseDelete({ entry, userId }: ExpenseDeleteProps) {
  const { save, saving, error } = useSetExpenseDeleted(entry.id);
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
      contentClassName="gap-space-md"
      action={{
        title: isRefund ? messages.deleteRefund : messages.deleteAction,
        variant: "danger",
        loading: saving,
        onPress: () => void remove(),
      }}
      actionHint={error ? <Notice message={error} /> : null}
    >
      <ScreenHeader
        back="/split"
        title={messages.deleteTitle}
        accent={isRefund ? messages.refundAccent : messages.expense}
      />
      <StatusBadge
        icon={Trash2}
        title={messages.removeTitle}
        accent={messages.removeAccent}
        message={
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
