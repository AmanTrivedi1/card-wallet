import type { StatementTransaction } from "@/features/statements/statements.types";
import type {
  SavedStatement,
  StatementPayload,
} from "@/features/statements/services/statements.service";
import {
  readStatementPayload,
  toStatementHistoryItem,
} from "@/features/statements/utils/statement-history";

const saved: SavedStatement = {
  id: "statement-1",
  cardId: "card-1",
  periodStart: "2026-11-09",
  periodEnd: "2026-12-07",
  statementDate: "2026-12-07",
  dueDate: "2026-12-27",
  fingerprint: "f".repeat(64),
  encryptedPayload: { ciphertext: "cipher", nonce: "nonce" },
  revision: 1,
  createdAt: "2026-12-19T00:00:00Z",
};

const row = (
  kind: StatementTransaction["kind"],
  direction: StatementTransaction["direction"],
  amountPaise: number,
): StatementTransaction => ({
  id: `${kind}-${amountPaise}`,
  date: "2026-11-10",
  description: "SAMPLE",
  category: null,
  amountPaise,
  direction,
  kind,
  source: { page: 1, line: 1 },
});

const payload: StatementPayload = {
  issuerName: "Sample Bank",
  cardLastFour: "4321",
  totalDuePaise: 129_900,
  minimumDuePaise: 10_000,
  ledger: null,
  verification: "unverified",
  transactions: [
    row("purchase", "debit", 129_900),
    row("refund", "credit", 200),
    row("payment", "credit", 500_000),
  ],
};

const failingDecrypt = () => {
  throw new Error("wrong key");
};

describe("toStatementHistoryItem", () => {
  it("summarises a readable statement", () => {
    expect(toStatementHistoryItem(saved, () => payload)).toEqual({
      id: "statement-1",
      isReadable: true,
      periodStart: "2026-11-09",
      periodEnd: "2026-12-07",
      statementDate: "2026-12-07",
      transactionCount: 3,
      netSpendPaise: 129_700,
    });
  });

  it("marks a statement that cannot be decrypted as unreadable", () => {
    expect(toStatementHistoryItem(saved, failingDecrypt)).toEqual({
      id: "statement-1",
      isReadable: false,
      periodEnd: "2026-12-07",
    });
  });
});

describe("readStatementPayload", () => {
  it("returns the payload, or null instead of throwing", () => {
    expect(readStatementPayload(saved, () => payload)).toBe(payload);
    expect(readStatementPayload(saved, failingDecrypt)).toBeNull();
  });
});
