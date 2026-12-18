import type {
  StatementTransaction,
  TransactionDirection,
  TransactionKind,
} from "@/features/statements/statements.types";

export type StatementSpend = {
  purchasesPaise: number;
  refundsPaise: number;
  netSpendPaise: number;
  paymentsPaise: number;
  chargesPaise: number;
  cashbackPaise: number;
  unclassifiedCount: number;
};

const CHARGE_KINDS: readonly TransactionKind[] = ["fee", "interest", "tax"];

const total = (
  transactions: StatementTransaction[],
  direction: TransactionDirection,
  kinds: readonly TransactionKind[],
) =>
  transactions
    .filter(
      (transaction) => transaction.direction === direction && kinds.includes(transaction.kind),
    )
    .reduce((sum, transaction) => sum + transaction.amountPaise, 0);

export function summarizeSpend(transactions: StatementTransaction[]): StatementSpend {
  const purchasesPaise = total(transactions, "debit", ["purchase"]);
  const refundsPaise = total(transactions, "credit", ["refund"]);

  return {
    purchasesPaise,
    refundsPaise,
    netSpendPaise: purchasesPaise - refundsPaise,
    paymentsPaise: total(transactions, "credit", ["payment"]),
    chargesPaise: total(transactions, "debit", CHARGE_KINDS),
    cashbackPaise: total(transactions, "credit", ["cashback"]),
    unclassifiedCount: transactions.filter((transaction) => transaction.kind === "unknown").length,
  };
}
