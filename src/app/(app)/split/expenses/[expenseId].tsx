import { ExpenseRoute } from "@/features/split/expenses/components/expense-route";
import { ExpenseDetails } from "@/features/split/expenses/components/expense-details";
import { ExpenseRemoved } from "@/features/split/expenses/components/expense-removed";

export default function ExpenseScreen() {
  return (
    <ExpenseRoute>
      {(view) =>
        view.entry.deleted_at ? <ExpenseRemoved {...view} /> : <ExpenseDetails {...view} />
      }
    </ExpenseRoute>
  );
}
