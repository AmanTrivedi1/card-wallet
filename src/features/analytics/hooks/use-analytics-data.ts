import { toAnalyticsTransactions } from "@/features/analytics/utils/analytics-transactions";
import { coveredMonths, toStatementSpan } from "@/features/analytics/utils/coverage";
import { useCards } from "@/features/cards/hooks/use-cards";
import { useMerchantPreferences } from "@/features/statements/hooks/use-merchant-preferences";
import { useReadableStatements } from "@/features/statements/hooks/use-readable-statements";

export function useAnalyticsData() {
  const { statements, readable, unreadableCount, isLoading, hasFailed, retry } =
    useReadableStatements();
  const { data: cards = [] } = useCards();
  const { preferences } = useMerchantPreferences();

  const spans = statements.map(toStatementSpan);
  const statementCardIds = new Set(statements.map((statement) => statement.cardId));

  return {
    statements,
    transactions: readable.flatMap(({ saved, payload }) =>
      toAnalyticsTransactions(saved, payload, preferences),
    ),
    spans,
    months: coveredMonths(spans),
    cards: cards.filter((card) => statementCardIds.has(card.id)),
    unreadableCount,
    isLoading,
    hasFailed,
    retry,
  };
}
