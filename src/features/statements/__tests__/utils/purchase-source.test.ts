import type { StatementTransaction } from "@/features/statements/statements.types";
import { isPurchase, purchaseSources } from "@/features/statements/utils/purchase-source";
import { generateVaultKey } from "@/features/vault/security/vault-crypto";

const vaultKey = generateVaultKey();
function row(id: string, overrides: Partial<StatementTransaction> = {}): StatementTransaction {
  return {
    id,
    date: "2026-12-14",
    description: "SAMPLE CAFE,PUNE",
    category: null,
    amountPaise: 360_000,
    direction: "debit",
    kind: "purchase",
    source: { page: 1, line: 1 },
    ...overrides,
  };
}
const sourcesOf = (transactions: StatementTransaction[], key = vaultKey, cardLastFour = "1234") => [
  ...purchaseSources(key, { cardLastFour, transactions }).values(),
];

it("stays the same when the statement is imported again", () => {
  const [first] = sourcesOf([row("row-4")]);
  const again = row("row-9", {
    description: "Sample  Cafe,Pune ",
    source: { page: 2, line: 9 },
    categoryOverride: "travel",
  });
  expect(first).toMatch(/^[0-9a-f]{64}$/);
  expect(sourcesOf([again])).toEqual([first]);
});

it("separates identical purchases, other details, other cards and other vaults", () => {
  const sources = [
    ...sourcesOf([row("a"), row("b")]),
    ...sourcesOf([row("a", { date: "2026-12-15" })]),
    ...sourcesOf([row("a", { amountPaise: 360_001 })]),
    ...sourcesOf([row("a", { description: "SAMPLE STORE,PUNE" })]),
    ...sourcesOf([row("a")], vaultKey, "5678"),
    ...sourcesOf([row("a")], generateVaultKey()),
  ];
  expect(new Set(sources).size).toBe(7);
});

it.each(["payment", "refund", "fee", "emi", "cashback", "interest", "tax", "unknown"] as const)(
  "leaves out a %s",
  (kind) => {
    expect(isPurchase(row("a", { kind }))).toBe(false);
    expect(sourcesOf([row("a", { kind })])).toEqual([]);
  },
);

it("leaves out credits and empty amounts", () => {
  expect(isPurchase(row("a", { direction: "credit" }))).toBe(false);
  expect(isPurchase(row("a", { amountPaise: 0 }))).toBe(false);
});
