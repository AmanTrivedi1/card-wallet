import { RefundForm } from "./refund-form";
import type { SavedExpenseView } from "./saved-expense";
import { RefundFormSkeleton } from "./refund-form-skeleton";
import { StatusScreen } from "@/components/ui/status-screen";
import { useRemainingShares } from "@/features/split/expenses/hooks/use-expenses";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export type ExpenseRefundProps = Pick<SavedExpenseView, "entry" | "members">;
export function ExpenseRefund({ entry, members }: ExpenseRefundProps) {
  const shares = useRemainingShares(entry, members);
  if (shares.status === "loading") return <RefundFormSkeleton />;
  if (shares.status === "unavailable")
    return (
      <StatusScreen
        message={messages.unavailableExpense}
        action={{ label: messages.back, href: "/split" }}
        onRetry={shares.retry}
      />
    );
  return <RefundForm original={entry} members={members} remaining={shares.remaining} />;
}
