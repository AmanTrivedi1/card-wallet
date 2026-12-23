import { toTextLines } from "./text-lines";
import { readStatementRows } from "./statement-rows";
import type { PdfPage } from "@/features/statements/pdf/pdf.types";
import { readStatementSummary, type StatementSummary } from "./statement-summary";
import { classifyTransaction } from "@/features/statements/utils/classify-transaction";
import { isStatementReconciled } from "@/features/statements/utils/reconcile-statement";
import type { ParsedStatement, StatementParseResult } from "@/features/statements/statements.types";

const hasConsistentDates = ({ periodStart, periodEnd, statementDate, dueDate }: StatementSummary) =>
  (periodStart === null || periodStart <= periodEnd) &&
  (periodStart === null || statementDate >= periodStart) &&
  dueDate >= periodEnd;

/**
 * Reads any bank's card statement with one set of rules. When the statement
 * prints its balance row, every transaction must add up to it; otherwise the
 * result is marked "unverified" for the person to check before saving.
 * Unexpected input becomes a "failed" result, never an exception.
 */
export function parseStatement(pages: PdfPage[]): StatementParseResult {
  try {
    const lines = toTextLines(pages);
    const summary = readStatementSummary(lines);
    if (!summary) {
      return { ok: false, error: "missingDetails" };
    }

    const table = readStatementRows(lines);
    if (table === "tooMany") {
      return { ok: false, error: "tooManyTransactions" };
    }
    // Without a balance row nothing would catch a missing transaction, so refuse instead.
    if (!summary.ledger && table.skippedCount > 0) {
      return { ok: false, error: "unreadableRows" };
    }

    const isTotalConsistent =
      summary.ledger === null || summary.ledger.closingPaise === summary.totalDuePaise;
    if (!hasConsistentDates(summary) || !isTotalConsistent) {
      return { ok: false, error: "invalidDetails" };
    }

    const transactions = table.rows.map((row) => ({ ...row, kind: classifyTransaction(row) }));
    if (summary.ledger && !isStatementReconciled(summary.ledger, transactions)) {
      return { ok: false, error: "unreconciled" };
    }

    const statement: ParsedStatement = {
      ...summary,
      verification: summary.ledger ? "reconciled" : "unverified",
      transactions,
    };
    return { ok: true, statement };
  } catch {
    return { ok: false, error: "failed" };
  }
}
