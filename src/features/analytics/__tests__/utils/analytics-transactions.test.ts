import { toAnalyticsTransactions } from "@/features/analytics/utils/analytics-transactions";
import type { StatementTransaction } from "@/features/statements/statements.types";

const row: StatementTransaction = {
  id: "row-1",
  date: "2026-11-10",
  description: "UPI_SAMPLE CAFE IND - Ref No: RT1",
  category: "Miscellaneous Stores",
  amountPaise: 15_000,
  direction: "debit",
  kind: "purchase",
  source: { page: 1, line: 3 },
};

describe("toAnalyticsTransactions", () => {
  it("tags rows with statement, card, merchant and resolved category", () => {
    const [result] = toAnalyticsTransactions(
      { id: "statement-1", cardId: "card-1" },
      { transactions: [row] },
      { "SAMPLE CAFE IND": "dining" },
    );

    expect(result).toMatchObject({
      key: "statement-1:row-1",
      statementId: "statement-1",
      cardId: "card-1",
      merchant: "SAMPLE CAFE IND",
      appCategory: "dining",
    });
  });
});
