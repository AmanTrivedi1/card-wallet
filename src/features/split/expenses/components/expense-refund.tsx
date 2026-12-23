import { RefundForm } from "./refund-form";
import { Button } from "@/components/ui/button";
import type { SavedExpenseView } from "./saved-expense";
import { StatusScreen } from "@/components/ui/status-screen";
import { useRemainingShares } from "@/features/split/expenses/hooks/use-expenses";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export type ExpenseRefundProps = Pick<SavedExpenseView, "entry" | "members">;
export function ExpenseRefund({ entry, members }: ExpenseRefundProps) {
  const shares = useRemainingShares(entry, members);
  if (shares.status === "loading")
    return <StatusScreen loading message={messages.loadingExpense} />;
  if (shares.status === "unavailable")
    return (
      <StatusScreen
        message={messages.unavailableExpense}
        action={{ label: messages.back, href: "/split" }}
      >
        <Button title={messages.retry} onPress={shares.retry} />
      </StatusScreen>
    );
  return <RefundForm original={entry} members={members} remaining={shares.remaining} />;
}
