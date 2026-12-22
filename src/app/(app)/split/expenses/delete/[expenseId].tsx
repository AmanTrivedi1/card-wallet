import { ExpenseDelete } from "@/features/split/expenses/components/expense-delete";
import { ExpenseRoute } from "@/features/split/expenses/components/expense-route";

export default function DeleteExpenseScreen() {
  return <ExpenseRoute>{(view) => <ExpenseDelete {...view} />}</ExpenseRoute>;
}
