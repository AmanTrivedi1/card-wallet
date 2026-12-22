import { ExpenseComments } from "@/features/split/expenses/components/expense-comments";
import { ExpenseRoute } from "@/features/split/expenses/components/expense-route";

export default function ExpenseCommentsScreen() {
  return <ExpenseRoute>{(view) => <ExpenseComments {...view} />}</ExpenseRoute>;
}
