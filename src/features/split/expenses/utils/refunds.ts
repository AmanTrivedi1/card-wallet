import type { Expense, Refund } from "@/features/split/expenses/expenses.schemas";
import type { Payment } from "@/features/split/expenses/expenses.types";

type RefundShares = Pick<Refund, "split_expense_shares">;

export function refundableShares(
  expense: Pick<Expense, "split_expense_payers"> & RefundShares,
  refunds: RefundShares[],
  activeIds: string[],
): Payment[] | null {
  const people = [...expense.split_expense_payers, ...expense.split_expense_shares];
  if (people.some(({ member_id: id }) => !id || !activeIds.includes(id))) return null;
  const refunded = refunds.flatMap((refund) => refund.split_expense_shares);
  return expense.split_expense_shares.flatMap(({ member_id: id, amount_minor: amount }) => {
    if (!id) return [];
    const returned = refunded
      .filter((share) => share.member_id === id)
      .reduce((sum, share) => sum + share.amount_minor, 0);
    return amount > returned ? [{ id, paise: amount - returned }] : [];
  });
}

export function allocateRefund(total: number, remaining: Payment[]): Payment[] {
  const pool = remaining.reduce((sum, share) => sum + share.paise, 0);
  if (total <= 0 || total > pool) return [];
  let leftover = total;
  const ranked = remaining.map(({ id, paise }) => {
    const product = BigInt(total) * BigInt(paise);
    const base = Number(product / BigInt(pool));
    leftover -= base;
    return { id, base, remainder: Number(product % BigInt(pool)) };
  });
  ranked.sort((a, b) => b.remainder - a.remainder || (a.id < b.id ? -1 : 1));
  const amounts = new Map(
    ranked.map(({ id, base }, index) => [id, base + (index < leftover ? 1 : 0)]),
  );
  return remaining
    .map(({ id }) => ({ id, paise: amounts.get(id) ?? 0 }))
    .filter(({ paise }) => paise > 0);
}
