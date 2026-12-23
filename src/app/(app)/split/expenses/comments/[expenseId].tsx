import { ExpenseRoute } from "@/features/split/expenses/components/expense-route";
import { ExpenseComments } from "@/features/split/expenses/components/expense-comments";

export default function ExpenseCommentsScreen() {
  return <ExpenseRoute>{(view) => <ExpenseComments {...view} />}</ExpenseRoute>;
}
