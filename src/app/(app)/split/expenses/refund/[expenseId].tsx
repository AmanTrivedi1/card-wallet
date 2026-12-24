import { ExpenseRoute } from "@/features/split/expenses/components/expense-route";
import { ExpenseRefund } from "@/features/split/expenses/components/expense-refund";
import { RefundFormSkeleton } from "@/features/split/expenses/components/refund-form-skeleton";

export default function RefundExpenseScreen() {
  return (
    <ExpenseRoute skeleton={<RefundFormSkeleton />}>
      {(view) => <ExpenseRefund {...view} />}
    </ExpenseRoute>
  );
}
