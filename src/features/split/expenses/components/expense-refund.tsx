import { Button } from "@/components/ui/button";
import { StatusScreen } from "@/components/ui/status-screen";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import { useRefunds } from "@/features/split/expenses/hooks/use-expenses";
import { refundableShares } from "@/features/split/expenses/utils/refunds";
import { isOutdated } from "@/lib/query-client";
import { RefundForm } from "./refund-form";
import type { SavedExpenseView } from "./saved-expense";

export type ExpenseRefundProps = Pick<SavedExpenseView, "entry" | "members">;

/** Load earlier refunds first, because they limit the next one. */
export function ExpenseRefund({ entry, members }: ExpenseRefundProps) {
  const query = useRefunds(entry.id);
  if (isOutdated(query)) return <StatusScreen loading message={messages.loadingExpense} />;
  if (!query.data)
    return (
      <StatusScreen
        message={messages.unavailableExpense}
        action={{ label: messages.back, href: "/split" }}
      >
        <Button title={messages.retry} onPress={() => void query.refetch()} />
      </StatusScreen>
    );
  const activeIds = members.map((member) => member.id);
  return (
    <RefundForm
      original={entry}
      members={members}
      remaining={refundableShares(entry, query.data, activeIds) ?? []}
    />
  );
}
