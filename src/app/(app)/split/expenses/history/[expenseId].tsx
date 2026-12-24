import { ExpenseRoute } from "@/features/split/expenses/components/expense-route";
import { ExpenseHistory } from "@/features/split/expenses/components/expense-history";
import { ExpenseHistorySkeleton } from "@/features/split/expenses/components/expense-history-skeleton";

export default function ExpenseHistoryScreen() {
  return (
    <ExpenseRoute skeleton={<ExpenseHistorySkeleton />}>
      {(view) => <ExpenseHistory {...view} />}
    </ExpenseRoute>
  );
}
