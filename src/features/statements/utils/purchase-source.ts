import { deriveSubkey, keyedHash } from "@/features/vault/security/vault-crypto";
import { PURCHASE_SOURCE_PURPOSE } from "@/features/statements/statements.constants";
import type { ParsedStatement, StatementTransaction } from "@/features/statements/statements.types";

/** Card repayments, transfers, fees and refunds are not purchases. */
export function isPurchase({ kind, direction, amountPaise }: StatementTransaction): boolean {
  return kind === "purchase" && direction === "debit" && amountPaise > 0;
}

/**
 * A private identity for each purchase, by transaction ID. It depends only on what
 * the bank printed, so importing or replacing the same statement gives the same
 * value. Identical purchases on one day are told apart by their order.
 */
export function purchaseSources(
  vaultKey: Uint8Array,
  { cardLastFour, transactions }: Pick<ParsedStatement, "cardLastFour" | "transactions">,
): Map<string, string> {
  const key = deriveSubkey(vaultKey, PURCHASE_SOURCE_PURPOSE);
  const seen = new Map<string, number>();
  const sources = new Map<string, string>();
  for (const transaction of transactions.filter(isPurchase)) {
    const description = transaction.description.toUpperCase().replace(/\s+/g, " ").trim();
    const printed = JSON.stringify([
      cardLastFour,
      transaction.date,
      transaction.amountPaise,
      description,
    ]);
    const occurrence = seen.get(printed) ?? 0;
    seen.set(printed, occurrence + 1);
    sources.set(transaction.id, keyedHash(key, `${printed}#${occurrence}`));
  }
  return sources;
}
