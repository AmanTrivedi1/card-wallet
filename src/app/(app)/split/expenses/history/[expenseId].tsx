import { ExpenseRoute } from "@/features/split/expenses/components/expense-route";
import { ExpenseHistory } from "@/features/split/expenses/components/expense-history";

export default function ExpenseHistoryScreen() {
  return <ExpenseRoute>{(view) => <ExpenseHistory {...view} />}</ExpenseRoute>;
}
