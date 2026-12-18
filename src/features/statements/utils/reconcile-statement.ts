import type { StatementLedger, StatementTransaction } from "@/features/statements/statements.types";

const sumPaise = (
  transactions: StatementTransaction[],
  direction: StatementTransaction["direction"],
) =>
  transactions
    .filter((transaction) => transaction.direction === direction)
    .reduce((total, transaction) => total + transaction.amountPaise, 0);

/**
 * Exact paise checks that no row was dropped, duplicated or misread: the
 * balance row must balance and the rows must add up to its debits and credits.
 */
export function isStatementReconciled(
  ledger: StatementLedger,
  transactions: StatementTransaction[],
): boolean {
  const isBalanced =
    ledger.openingPaise + ledger.debitsPaise - ledger.creditsPaise === ledger.closingPaise;

  return (
    isBalanced &&
    sumPaise(transactions, "debit") === ledger.debitsPaise &&
    sumPaise(transactions, "credit") === ledger.creditsPaise
  );
}
