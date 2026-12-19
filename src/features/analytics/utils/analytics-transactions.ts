import type { AnalyticsTransaction } from "@/features/analytics/analytics.types";
import type {
  SavedStatement,
  StatementPayload,
} from "@/features/statements/services/statements.service";
import {
  merchantKey,
  resolveCategory,
  type MerchantPreferences,
} from "@/features/statements/utils/categories";

export function toAnalyticsTransactions(
  saved: Pick<SavedStatement, "id" | "cardId">,
  payload: Pick<StatementPayload, "transactions">,
  preferences: MerchantPreferences,
): AnalyticsTransaction[] {
  return payload.transactions.map((transaction) => ({
    ...transaction,
    key: `${saved.id}:${transaction.id}`,
    statementId: saved.id,
    cardId: saved.cardId,
    merchant: merchantKey(transaction.description),
    appCategory: resolveCategory(transaction, preferences),
  }));
}
