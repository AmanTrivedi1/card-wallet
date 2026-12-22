import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";
import type { FriendExpense } from "@/features/split/balances/balances.schemas";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { DatedExpenseRow } from "@/features/split/shared/dated-expense-row";

export type FriendExpenseRowProps = { expense: FriendExpense; userId: string };
export function FriendExpenseRow({ expense, userId }: FriendExpenseRowProps) {
  const payer =
    expense.payer_id === userId
      ? EXPENSE_MESSAGES.you
      : (expense.payer_name ?? GROUP_MESSAGES.formerMember);
  return (
    <DatedExpenseRow
      expense={expense}
      payer={expense.payer_count > 1 ? EXPENSE_MESSAGES.multiple : payer}
      context={expense.group_name ?? messages.direct}
      balance={expense.debt_minor}
      emptyLabel={messages.noDebt}
    />
  );
}
