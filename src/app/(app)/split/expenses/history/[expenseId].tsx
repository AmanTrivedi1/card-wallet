import { ExpenseHistory } from "@/features/split/expenses/components/expense-history";
import { ExpenseRoute } from "@/features/split/expenses/components/expense-route";

export default function ExpenseHistoryScreen() {
  return <ExpenseRoute>{(view) => <ExpenseHistory {...view} />}</ExpenseRoute>;
}
