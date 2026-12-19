import type { AnalyticsTransaction } from "@/features/analytics/analytics.types";
import { toAnalyticsTransactions } from "@/features/analytics/utils/analytics-transactions";
import { coveredMonths, toStatementSpan } from "@/features/analytics/utils/coverage";
import { useCards } from "@/features/cards/hooks/use-cards";
import { useMerchantPreferences } from "@/features/statements/hooks/use-merchant-preferences";
import { useAllStatements } from "@/features/statements/hooks/use-statements";
import { decryptStatementPayload } from "@/features/statements/services/statements.service";
import { readStatementPayload } from "@/features/statements/utils/statement-history";
import { useVault } from "@/features/vault/hooks/use-vault";

export function useAnalyticsData() {
  const { getVaultKey } = useVault();
  const { data: saved, isLoading, isError, refetch } = useAllStatements();
  const { data: cards = [] } = useCards();
  const { preferences } = useMerchantPreferences();

  const statements = saved ?? [];
  const transactions: AnalyticsTransaction[] = [];
  let unreadableCount = 0;
  for (const statement of statements) {
    const payload = readStatementPayload(statement, (item) =>
      decryptStatementPayload(getVaultKey(), item),
    );
    if (payload) {
      transactions.push(...toAnalyticsTransactions(statement, payload, preferences));
    } else {
      unreadableCount += 1;
    }
  }

  const spans = statements.map(toStatementSpan);
  const statementCardIds = new Set(statements.map((statement) => statement.cardId));

  return {
    statements,
    transactions,
    spans,
    months: coveredMonths(spans),
    cards: cards.filter((card) => statementCardIds.has(card.id)),
    unreadableCount,
    isLoading,
    hasFailed: isError && !saved,
    retry: () => void refetch(),
  };
}

export type AnalyticsData = ReturnType<typeof useAnalyticsData>;
