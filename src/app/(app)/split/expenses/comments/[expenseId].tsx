import { ExpenseRoute } from "@/features/split/expenses/components/expense-route";
import { ExpenseComments } from "@/features/split/expenses/components/expense-comments";
import { ExpenseCommentsSkeleton } from "@/features/split/expenses/components/expense-comments-skeleton";

export default function ExpenseCommentsScreen() {
  return (
    <ExpenseRoute skeleton={<ExpenseCommentsSkeleton />}>
      {(view) => <ExpenseComments {...view} />}
    </ExpenseRoute>
  );
}
