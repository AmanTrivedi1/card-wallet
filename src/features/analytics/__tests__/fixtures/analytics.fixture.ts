import type { AnalyticsTransaction, StatementSpan } from "@/features/analytics/analytics.types";

/** Synthetic analytics rows. No real data. */
export function transaction(overrides: Partial<AnalyticsTransaction>): AnalyticsTransaction {
  const id = overrides.id ?? "row-1";
  return {
    id,
    key: `${overrides.statementId ?? "statement-1"}:${id}`,
    statementId: "statement-1",
    cardId: "card-1",
    date: "2026-11-10",
    description: "SAMPLE STORE,PUNE",
    merchant: "SAMPLE STORE",
    category: null,
    appCategory: "shopping",
    amountPaise: 10_000,
    direction: "debit",
    kind: "purchase",
    source: { page: 1, line: 1 },
    ...overrides,
  };
}

export const span = (overrides: Partial<StatementSpan>): StatementSpan => ({
  statementId: "statement-1",
  cardId: "card-1",
  start: "2026-11-01",
  end: "2026-11-30",
  ...overrides,
});
