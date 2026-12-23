import { router, usePreventRemove } from "expo-router";
import { Button } from "@/components/ui/button";
import { FormScreen } from "@/components/ui/form-screen";
import { Notice } from "@/components/ui/notice";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import { useExpense } from "@/features/split/expenses/hooks/use-expenses";
import { useSaveEntry } from "@/features/split/expenses/hooks/use-save-entry";
import { setExpenseDeleted } from "@/features/split/expenses/services/expenses.service";
import { ExpenseHeading } from "./expense-heading";
import type { SavedExpenseView } from "./saved-expense";
import { SavedExpenseSummary } from "./saved-expense-summary";
import { TrashBadge } from "./trash-badge";

export type ExpenseRemovedProps = Pick<SavedExpenseView, "entry" | "userId">;

export function ExpenseRemoved({ entry, userId }: ExpenseRemovedProps) {
  const { refetch } = useExpense(entry.id);
  const { save, saving, error, rejection } = useSaveEntry(setExpenseDeleted, refetch);
  usePreventRemove(saving);
  const issue = rejection === "locked" ? messages.restoreBlocked : error;
  const subject = entry.type === "refund" ? messages.refundAccent : messages.expense;
  return (
    <FormScreen
      sensitive
      contentClassName="gap-4"
      action={
        entry.split_ledgers.archived_at
          ? undefined
          : {
              title: messages.restore,
              loading: saving,
              onPress: () =>
                void save({ expenseId: entry.id, revision: entry.revision, deleted: false }),
            }
      }
      actionHint={issue ? <Notice message={issue} /> : null}
    >
      <ExpenseHeading title={messages.removedTitle} accent={subject} />
      <TrashBadge title={subject + " "} accent={messages.removed} hint={messages.restoreHint} />
      <SavedExpenseSummary entry={entry} userId={userId} />
      <Button
        variant="link"
        title={messages.comments}
        onPress={() =>
          router.navigate({
            pathname: "/split/expenses/comments/[expenseId]",
            params: { expenseId: entry.id },
          })
        }
      />
      <Button
        variant="link"
        title={messages.editHistory}
        onPress={() =>
          router.navigate({
            pathname: "/split/expenses/history/[expenseId]",
            params: { expenseId: entry.id },
          })
        }
      />
      <Button
        variant="link"
        title={messages.keepDeleted}
        disabled={saving}
        onPress={() => router.back()}
      />
    </FormScreen>
  );
}
