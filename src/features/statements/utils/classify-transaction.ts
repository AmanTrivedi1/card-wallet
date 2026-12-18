import type { TransactionDirection, TransactionKind } from "@/features/statements/statements.types";

type ClassifyInput = {
  description: string;
  category: string | null;
  direction: TransactionDirection;
};

const DEBIT_RULES: readonly [RegExp, TransactionKind][] = [
  [/\b(?:REVERSAL|PAYMENT RETURN(?:ED)?|DISHONOU?R(?:ED)?)\b/i, "reversal"],
  [/\b(?:[CSI]?GST|TAX)\b/i, "tax"],
  [/\b(?:INTEREST|FINANCE CHARGES?)\b/i, "interest"],
  [/\bEMI\b/i, "emi"],
  [/\b(?:FEES?|CHARGES?|SURCHARGE|PENALTY)\b/i, "fee"],
];

const CREDIT_RULES: readonly [RegExp, TransactionKind][] = [
  [/\bCASH ?BACK\b/i, "cashback"],
  [/\b(?:REVERSAL|REVERSED|WAIVER|WAIVED)\b/i, "reversal"],
  [/\b(?:PAYMENT|AUTOPAY|AUTO DEBIT|NEFT|IMPS|RTGS|BBPS)\b/i, "payment"],
  [/\b(?:REFUND|RETURN)\b/i, "refund"],
];

/**
 * Best-effort kind from the row text. Debits default to purchases. A credit
 * that names a merchant category is treated as a merchant refund; any other
 * unrecognised credit stays "unknown" so it can be reviewed, not guessed.
 */
export function classifyTransaction({
  description,
  category,
  direction,
}: ClassifyInput): TransactionKind {
  const rules = direction === "debit" ? DEBIT_RULES : CREDIT_RULES;
  const match = rules.find(([pattern]) => pattern.test(description));

  if (match) {
    return match[1];
  }
  if (direction === "debit") {
    return "purchase";
  }
  return category ? "refund" : "unknown";
}
