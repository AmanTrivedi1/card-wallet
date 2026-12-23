import { router } from "expo-router";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { ExpenseSummary } from "./expense-summary";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { StatusScreen } from "@/components/ui/status-screen";
import { SavedExpenseSummary } from "./saved-expense-summary";
import { useExpense } from "@/features/split/expenses/hooks/use-expenses";
import type { ExpenseDraft } from "@/features/split/expenses/expenses.types";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export type ExpenseConflictProps = {
  draft: ExpenseDraft;
  expenseId: string;
  userId: string;
  onContinue: (revision: number) => void;
  onDiscard: () => void;
};

export function ExpenseConflict({
  draft,
  expenseId,
  userId,
  onContinue,
  onDiscard,
}: ExpenseConflictProps) {
  const query = useExpense(expenseId);
  const latest = query.data;
  if (query.isFetching) return <StatusScreen loading message={messages.loadingExpense} />;
  if (query.isError || !latest)
    return (
      <StatusScreen
        message={messages.unavailableExpense}
        action={{ label: messages.back, href: "/split" }}
      >
        <Button title={messages.retry} onPress={() => void query.refetch()} />
      </StatusScreen>
    );
  const isDeleted = !!latest.deleted_at;
  function openLatest() {
    onDiscard();
    router.dismissTo({ pathname: "/split/expenses/[expenseId]", params: { expenseId } });
  }
  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-md"
      action={
        isDeleted
          ? { title: messages.view, onPress: openLatest }
          : { title: messages.keepMine, onPress: () => onContinue(latest.revision) }
      }
    >
      <ScreenHeader back="/split" title={messages.conflictTitle} accent={messages.conflictAccent} />
      <Notice message={isDeleted ? messages.conflictDeleted : messages.conflictHint} />
      <SavedExpenseSummary label={messages.latestVersion} entry={latest} userId={userId} />
      <ExpenseSummary
        label={messages.yourVersion}
        title={draft.title}
        total={draft.totalPaise}
        currency={draft.currency}
        date={draft.date}
        paid={draft.payments.find((p) => p.id === userId)?.paise ?? 0}
        owed={draft.shares.find((s) => s.id === userId)?.paise ?? 0}
      />
      <Button
        variant="link"
        title={messages.editHistory}
        onPress={() =>
          router.navigate({
            pathname: "/split/expenses/history/[expenseId]",
            params: { expenseId },
          })
        }
      />
      {!isDeleted && <Button variant="link" title={messages.useLatest} onPress={openLatest} />}
    </FormScreen>
  );
}
