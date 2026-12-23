import { ExpenseSummary } from "./expense-summary";
import type { Expense } from "@/features/split/expenses/expenses.schemas";

export type SavedExpenseSummaryProps = { entry: Expense; userId: string; label?: string };

export function SavedExpenseSummary({ entry, userId, label }: SavedExpenseSummaryProps) {
  const isMine = (item: { member_id: string | null }) => item.member_id === userId;
  return (
    <ExpenseSummary
      type={entry.type}
      label={label}
      title={entry.title}
      total={entry.total_minor}
      currency={entry.currency}
      date={entry.occurred_on}
      paid={entry.split_expense_payers.find(isMine)?.amount_minor ?? 0}
      owed={entry.split_expense_shares.find(isMine)?.amount_minor ?? 0}
    />
  );
}
