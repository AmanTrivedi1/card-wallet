import { ExpenseRoute } from "@/features/split/expenses/components/expense-route";
import { ExpenseLoader } from "@/features/split/expenses/components/expense-loader";
import { ExpenseFormSkeleton } from "@/features/split/expenses/components/expense-form-skeleton";

export default function EditExpenseScreen() {
  return (
    <ExpenseRoute skeleton={<ExpenseFormSkeleton isEditing />}>
      {({ entry, userId }) => (
        <ExpenseLoader
          original={entry}
          userId={userId}
          ledgerId={entry.ledger_id}
          groupName={entry.split_ledgers.kind === "group" ? entry.split_ledgers.name : undefined}
        />
      )}
    </ExpenseRoute>
  );
}
