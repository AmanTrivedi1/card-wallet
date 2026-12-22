import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { netEffect } from "@/features/split/expenses/utils/payments";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import type { LedgerExpense } from "@/features/split/groups/groups.schemas";
import { INVITE_MESSAGES } from "@/features/split/invitations/invitations.messages";
import { DatedExpenseRow } from "@/features/split/shared/dated-expense-row";

export type LedgerExpenseRowProps = {
  expense: LedgerExpense;
  userId: string;
  names: Map<string, string>;
  /** Where the expense belongs, when the list mixes several groups. */
  context?: string;
};
export function LedgerExpenseRow({ expense, userId, names, context }: LedgerExpenseRowProps) {
  const payers = expense.split_expense_payers;
  const payer = payers[0]?.member_id;
  const paid = payers.find((item) => item.member_id === userId)?.amount_minor ?? 0;
  const share =
    expense.split_expense_shares.find((item) => item.member_id === userId)?.amount_minor ?? 0;
  const name = payer === userId ? messages.you : payer ? names.get(payer) : messages.formerMember;
  return (
    <DatedExpenseRow
      expense={expense}
      payer={payers.length > 1 ? EXPENSE_MESSAGES.multiple : (name ?? INVITE_MESSAGES.member)}
      context={context}
      balance={netEffect(expense.type, paid, share)}
      emptyLabel={paid ? messages.even : messages.excluded}
    />
  );
}
