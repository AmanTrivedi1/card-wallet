import type { PaymentCard } from "@/features/cards/cards.types";
import { summarizeSpend } from "@/features/statements/utils/statement-spend";
import type { ParsedStatement } from "@/features/statements/statements.types";
import {
  canChooseStatementCard,
  matchStatementCards,
  statementWarnings,
} from "@/features/statements/utils/validate-statement";

const card = (overrides: Partial<PaymentCard>): PaymentCard => ({
  id: "card-1",
  cardType: "credit",
  issuerName: "Axis Bank",
  cardName: null,
  network: "visa",
  lastFour: "4321",
  color: "graphite",
  dueDay: 27,
  reminderEnabled: false,
  reminderDaysBefore: 2,
  paidDueDate: null,
  encryptedSecrets: { ciphertext: "cipher", nonce: "nonce" },
  keyVersion: 1,
  schemaVersion: 1,
  createdAt: "2026-12-01T00:00:00Z",
  updatedAt: "2026-12-01T00:00:00Z",
  ...overrides,
});

const statement: ParsedStatement = {
  issuerName: "Axis Bank",
  cardLastFour: "4321",
  periodStart: "2026-11-09",
  periodEnd: "2026-12-07",
  statementDate: "2026-12-07",
  dueDate: "2026-12-27",
  totalDuePaise: 0,
  minimumDuePaise: 0,
  ledger: { openingPaise: 0, debitsPaise: 0, creditsPaise: 0, closingPaise: 0 },
  verification: "reconciled",
  transactions: [],
};

const spend = summarizeSpend([]);

describe("matchStatementCards", () => {
  const cards = [
    card({}),
    card({ id: "card-2", issuerName: "Other Bank" }),
    card({ id: "debit", cardType: "debit" }),
    card({ id: "card-3", lastFour: "9999" }),
  ];

  it("offers only credit cards with the same last four", () => {
    const { candidates } = matchStatementCards({ statement, cards, preferredCardId: null });

    expect(candidates.map((candidate) => candidate.id)).toEqual(["card-1", "card-2"]);
  });

  it("pre-selects the opened card only when it matches", () => {
    expect(
      matchStatementCards({ statement, cards, preferredCardId: "card-2" }).selectedCardId,
    ).toBe("card-2");
    expect(
      matchStatementCards({ statement, cards, preferredCardId: "card-3" }).selectedCardId,
    ).toBeNull();
  });

  it("never links by last four alone", () => {
    const single = [card({})];

    expect(
      matchStatementCards({ statement, cards: single, preferredCardId: null }).selectedCardId,
    ).toBeNull();
  });
});

describe("canChooseStatementCard", () => {
  const first = card({});
  const second = card({ id: "card-2" });

  it("hides the choice when the only matching card is already selected", () => {
    expect(canChooseStatementCard([first], first)).toBe(false);
  });

  it("offers a choice when a card still needs choosing or another one matches", () => {
    expect(canChooseStatementCard([first], null)).toBe(true);
    expect(canChooseStatementCard([first, second], first)).toBe(true);
    expect(canChooseStatementCard([], null)).toBe(true);
  });
});

describe("statementWarnings", () => {
  it("is empty for a matching, reconciled statement", () => {
    expect(
      statementWarnings({ statement, spend, card: card({}), preferredCard: card({}) }),
    ).toEqual([]);
  });

  it("flags mismatches without blocking", () => {
    expect(
      statementWarnings({
        statement: { ...statement, verification: "unverified" },
        spend: { ...spend, unclassifiedCount: 1 },
        card: card({ issuerName: "HDFC Bank", dueDay: 5 }),
        preferredCard: card({ id: "card-3", lastFour: "9999" }),
      }),
    ).toEqual(["cardMismatch", "issuerMismatch", "dueDayChanged", "unverified", "unclassified"]);
  });

  it("treats a due day past the month end as the last day", () => {
    const november = { ...statement, periodEnd: "2026-11-07", dueDate: "2026-11-30" };

    expect(
      statementWarnings({
        statement: november,
        spend,
        card: card({ dueDay: 31 }),
        preferredCard: null,
      }),
    ).toEqual([]);
  });
});
