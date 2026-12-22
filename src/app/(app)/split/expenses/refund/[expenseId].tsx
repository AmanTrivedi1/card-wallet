import { ExpenseRefund } from "@/features/split/expenses/components/expense-refund";
import { ExpenseRoute } from "@/features/split/expenses/components/expense-route";

export default function RefundExpenseScreen() {
  return <ExpenseRoute>{(view) => <ExpenseRefund {...view} />}</ExpenseRoute>;
}
