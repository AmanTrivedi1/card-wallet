import { Trash2 } from "lucide-react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { router, usePreventRemove } from "expo-router";
import type { SavedExpenseView } from "./saved-expense";
import { FormScreen } from "@/components/ui/form-screen";
import { StatusBadge } from "@/components/ui/status-badge";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SavedExpenseSummary } from "./saved-expense-summary";
import { useSetExpenseDeleted } from "@/features/split/expenses/hooks/use-expenses";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export type ExpenseRemovedProps = Pick<SavedExpenseView, "entry" | "userId">;

export function ExpenseRemoved({ entry, userId }: ExpenseRemovedProps) {
  const { save, saving, error, rejection } = useSetExpenseDeleted(entry.id);
  usePreventRemove(saving);
  const issue = rejection === "locked" ? messages.restoreBlocked : error;
  const subject = entry.type === "refund" ? messages.refundAccent : messages.expense;
  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-md"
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
      <ScreenHeader back="/split" title={messages.removedTitle} accent={subject} />
      <StatusBadge
        icon={Trash2}
        title={subject + " "}
        accent={messages.removed}
        message={messages.restoreHint}
      />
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
