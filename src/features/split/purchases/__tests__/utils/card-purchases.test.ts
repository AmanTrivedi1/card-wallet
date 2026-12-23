import { generateVaultKey } from "@/features/vault/security/vault-crypto";
import type { SharedPurchase } from "@/features/split/purchases/purchases.schemas";
import type { StatementTransaction } from "@/features/statements/statements.types";
import type { ReadableStatement } from "@/features/statements/hooks/use-readable-statements";
import { toCardPurchases, toPurchaseDraft } from "@/features/split/purchases/utils/card-purchases";

const vaultKey = generateVaultKey();
function row(id: string, overrides: Partial<StatementTransaction> = {}): StatementTransaction {
  return {
    id,
    date: "2026-12-14",
    description: "UPI-SAMPLE CAFE-00001111@bank REF 2222",
    category: null,
    amountPaise: 360_000,
    direction: "debit",
    kind: "purchase",
    source: { page: 1, line: 1 },
    ...overrides,
  };
}
function statement(id: string, transactions: StatementTransaction[]): ReadableStatement {
  return {
    saved: {
      id,
      cardId: "card-1",
      periodStart: null,
      periodEnd: "2026-12-20",
      statementDate: "2026-12-20",
      dueDate: "2027-01-05",
      fingerprint: id,
      encryptedPayload: { ciphertext: "", nonce: "" },
      revision: 1,
      createdAt: "2026-12-20T00:00:00Z",
    },
    payload: {
      issuerName: null,
      cardLastFour: "1234",
      totalDuePaise: 0,
      minimumDuePaise: null,
      ledger: null,
      verification: "unverified",
      transactions,
    },
  };
}
const read = (statements: ReadableStatement[], shared: SharedPurchase[] = []) =>
  toCardPurchases(statements, vaultKey, {}, shared);

it("lists only purchases, newest first, and once per printed purchase", () => {
  const purchases = read([
    statement("one", [
      row("a"),
      row("b", { date: "2026-12-16", description: "SAMPLE STORE" }),
      row("c", { kind: "payment", direction: "credit" }),
    ]),
    statement("two", [row("d")]),
  ]);
  expect(purchases.map(({ date }) => date)).toEqual(["2026-12-16", "2026-12-14"]);
});

it("finds the shared expense again after another import", () => {
  const [before] = read([statement("one", [row("a")])]);
  const shared: SharedPurchase = {
    source: before?.source ?? "",
    expense_id: "10000000-0000-4000-8000-000000000001",
    title: "Dinner",
    group_name: "Goa",
    share_minor: 120_000,
    currency: "INR",
    can_open: true,
  };
  const [after, other] = read(
    [statement("two", [row("z"), row("y", { date: "2026-12-01" })])],
    [shared],
  );
  expect(after?.shared).toEqual(shared);
  expect(other?.shared).toBeNull();
});

it("fills in reviewed details without the bank's payment reference", () => {
  const [purchase] = read([statement("one", [row("a", { categoryOverride: "travel" })])]);
  if (!purchase) throw new Error("Expected a purchase");
  const draft = toPurchaseDraft(purchase);
  expect(draft).toEqual({
    source: purchase.source,
    category: "transport",
    values: {
      title: expect.stringMatching(/^Sample Cafe/),
      amount: "3600.00",
      currency: "INR",
      date: "2026-12-14",
      note: "",
    },
  });
  expect(draft.values.title).not.toMatch(/\d/);
});

it("uses a plain name when the merchant cannot be read", () => {
  expect(read([statement("one", [row("a", { description: "UPI-99990000" })])])[0]?.name).toBe(
    "Card purchase",
  );
});
