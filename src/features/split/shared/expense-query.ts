type ExpenseCursor = { id: string; occurred_on: string };

/** Columns of `ledgerExpenseSchema`. */
export const LEDGER_EXPENSE_FIELDS =
  "id,title,type,occurred_on,category,total_minor,currency,split_expense_payers(id,member_id,amount_minor),split_expense_shares(id,member_id,amount_minor)";

/** Filter for the page after a cursor, in newest-first order. */
export function olderThan({ id, occurred_on }: ExpenseCursor) {
  return `occurred_on.lt.${occurred_on},and(occurred_on.eq.${occurred_on},id.lt.${id})`;
}
