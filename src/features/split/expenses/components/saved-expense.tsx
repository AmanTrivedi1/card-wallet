import type { ReactElement, ReactNode } from "react";
import { StatusScreen } from "@/components/ui/status-screen";
import type { Member } from "@/features/split/expenses/expenses.types";
import type { Expense } from "@/features/split/expenses/expenses.schemas";
import { useSavedExpense } from "@/features/split/expenses/hooks/use-expenses";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export type SavedExpenseView = {
  entry: Expense;
  userId: string;
  members: Member[];
  hasDeparted: boolean;
  nameOf: (memberId: string | null) => string;
  isStale: boolean;
  isRetrying: boolean;
  retry: () => void;
};
export type SavedExpenseProps = {
  id: string;
  userId: string;
  skeleton?: ReactElement;
  children: (view: SavedExpenseView) => ReactNode;
};

export function SavedExpense({ id, userId, skeleton, children }: SavedExpenseProps) {
  const expense = useSavedExpense(id, userId);
  if (expense.status === "loading")
    return skeleton ?? <StatusScreen loading message={messages.loadingExpense} />;
  if (expense.status === "unavailable")
    return (
      <StatusScreen
        message={messages.unavailableExpense}
        action={{ label: messages.back, href: "/split" }}
        onRetry={expense.retry}
      />
    );
  return children(expense.view);
}
