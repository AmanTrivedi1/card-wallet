import { ExpenseRoute } from "@/features/split/expenses/components/expense-route";
import { ExpenseDetails } from "@/features/split/expenses/components/expense-details";
import { ExpenseRemoved } from "@/features/split/expenses/components/expense-removed";
import { ExpenseDetailsSkeleton } from "@/features/split/expenses/components/expense-details-skeleton";

export default function ExpenseScreen() {
  return (
    <ExpenseRoute skeleton={<ExpenseDetailsSkeleton />}>
      {(view) =>
        view.entry.deleted_at ? <ExpenseRemoved {...view} /> : <ExpenseDetails {...view} />
      }
    </ExpenseRoute>
  );
}
