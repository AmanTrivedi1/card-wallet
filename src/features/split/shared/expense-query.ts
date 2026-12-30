type ExpenseCursor = { id: string; occurred_on: string; created_at: string };

export const LEDGER_EXPENSE_FIELDS =
  "id,title,type,occurred_on,created_at,category,total_minor,currency,split_expense_payers(id,member_id,amount_minor),split_expense_shares(id,member_id,amount_minor)";

export function olderThan({ id, occurred_on, created_at }: ExpenseCursor) {
  const sameDay = `occurred_on.eq.${occurred_on}`;
  return `occurred_on.lt.${occurred_on},and(${sameDay},created_at.lt."${created_at}"),and(${sameDay},created_at.eq."${created_at}",id.lt.${id})`;
}
