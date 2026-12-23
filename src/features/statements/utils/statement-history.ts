import { summarizeSpend } from "./statement-spend";
import type {
  SavedStatement,
  StatementPayload,
} from "@/features/statements/services/statements.service";

export type StatementHistoryItem =
  | {
      id: string;
      isReadable: true;
      periodStart: string | null;
      periodEnd: string;
      statementDate: string;
      transactionCount: number;
      netSpendPaise: number;
    }
  | { id: string; isReadable: false; periodEnd: string };

export function toStatementHistoryItem(
  saved: SavedStatement,
  decrypt: (saved: SavedStatement) => StatementPayload,
): StatementHistoryItem {
  try {
    const { transactions } = decrypt(saved);
    return {
      id: saved.id,
      isReadable: true,
      periodStart: saved.periodStart,
      periodEnd: saved.periodEnd,
      statementDate: saved.statementDate,
      transactionCount: transactions.length,
      netSpendPaise: summarizeSpend(transactions).netSpendPaise,
    };
  } catch {
    return { id: saved.id, isReadable: false, periodEnd: saved.periodEnd };
  }
}

export function readStatementPayload(
  saved: SavedStatement,
  decrypt: (saved: SavedStatement) => StatementPayload,
): StatementPayload | null {
  try {
    return decrypt(saved);
  } catch {
    return null;
  }
}
