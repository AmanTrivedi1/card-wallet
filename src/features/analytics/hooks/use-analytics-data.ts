import { useCards } from "@/features/cards/hooks/use-cards";
import { coveredMonths, toStatementSpan } from "@/features/analytics/utils/coverage";
import { toAnalyticsTransactions } from "@/features/analytics/utils/analytics-transactions";
import { useReadableStatements } from "@/features/statements/hooks/use-readable-statements";
import { useMerchantPreferences } from "@/features/statements/hooks/use-merchant-preferences";

export function useAnalyticsData() {
  const { statements, readable, ...state } = useReadableStatements();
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
    ...state,
  };
}
