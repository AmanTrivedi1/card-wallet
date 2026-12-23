import { ExpenseRoute } from "@/features/split/expenses/components/expense-route";
import { ExpenseRefund } from "@/features/split/expenses/components/expense-refund";

export default function RefundExpenseScreen() {
  return <ExpenseRoute>{(view) => <ExpenseRefund {...view} />}</ExpenseRoute>;
}
