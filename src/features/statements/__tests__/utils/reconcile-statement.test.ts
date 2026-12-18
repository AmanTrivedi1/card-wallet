import type { StatementLedger, StatementTransaction } from "@/features/statements/statements.types";
import { isStatementReconciled } from "@/features/statements/utils/reconcile-statement";

const ledger: StatementLedger = {
  openingPaise: 500_000,
  debitsPaise: 130_100,
  creditsPaise: 500_200,
  closingPaise: 129_900,
};

const row = (
  amountPaise: number,
  direction: StatementTransaction["direction"],
): StatementTransaction => ({
  id: `row-${amountPaise}-${direction}`,
  date: "2026-11-10",
  description: "SAMPLE",
  category: null,
  amountPaise,
  direction,
  kind: "purchase",
  source: { page: 1, line: 1 },
});

const rows = [row(129_900, "debit"), row(200, "debit"), row(200, "credit"), row(500_000, "credit")];

describe("isStatementReconciled", () => {
  it("accepts a balanced ledger whose rows match its totals", () => {
    expect(isStatementReconciled(ledger, rows)).toBe(true);
    expect(
      isStatementReconciled({ ...ledger, openingPaise: -129_900, closingPaise: -500_000 }, rows),
    ).toBe(true);
  });

  it("rejects an unbalanced ledger or missing, extra or changed rows", () => {
    expect(isStatementReconciled({ ...ledger, closingPaise: 129_901 }, rows)).toBe(false);
    expect(isStatementReconciled(ledger, rows.slice(1))).toBe(false);
    expect(isStatementReconciled(ledger, [...rows, row(1, "debit")])).toBe(false);
    expect(isStatementReconciled(ledger, [row(129_901, "debit"), ...rows.slice(1)])).toBe(false);
  });
});
