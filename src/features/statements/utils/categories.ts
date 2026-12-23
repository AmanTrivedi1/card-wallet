import { MERCHANT_KEY_WORDS } from "@/features/statements/statements.constants";
import { BANK_CATEGORY_RULES, MERCHANT_KEYWORD_RULES, type CategoryRule } from "./category-rules";
import type {
  AppCategory,
  StatementTransaction,
  TransactionKind,
} from "@/features/statements/statements.types";

export type MerchantPreferences = Readonly<Record<string, AppCategory>>;

const CATEGORISED_KINDS: readonly TransactionKind[] = ["purchase", "refund", "unknown"];

const REFERENCE_SUFFIX = /\s[-–]\s*REF(?:ERENCE)?\b.*$|\bREF\s*NO\b.*$/;
const PAYMENT_PREFIX = /^(?:UPI|POS|ECOM|NEFT|IMPS)[\s_\-/*]+/;

const matchRules = (text: string, rules: readonly CategoryRule[]) =>
  rules.find(([pattern]) => pattern.test(text))?.[1] ?? null;

export function merchantKey(description: string): string {
  const words = description
    .toUpperCase()
    .replace(REFERENCE_SUFFIX, "")
    .replace(PAYMENT_PREFIX, "")
    .split(",")[0]!
    .split(/[^A-Z0-9&]+/)
    .filter((word) => word.length > 1 && !/\d/.test(word));
  return words.slice(0, MERCHANT_KEY_WORDS).join(" ");
}

export function isCategorised(kind: TransactionKind): boolean {
  return CATEGORISED_KINDS.includes(kind);
}

export function suggestCategory(
  transaction: Pick<StatementTransaction, "description" | "category">,
): AppCategory {
  return (
    matchRules(transaction.description.toUpperCase(), MERCHANT_KEYWORD_RULES) ??
    matchRules((transaction.category ?? "").toUpperCase(), BANK_CATEGORY_RULES) ??
    "other"
  );
}

export function resolveCategory(
  transaction: StatementTransaction,
  preferences: MerchantPreferences,
): AppCategory | null {
  if (!isCategorised(transaction.kind)) {
    return null;
  }
  const merchant = merchantKey(transaction.description);
  return (
    transaction.categoryOverride ??
    (merchant ? preferences[merchant] : undefined) ??
    suggestCategory(transaction)
  );
}

export function withCategoryOverride(
  transactions: StatementTransaction[],
  transactionId: string,
  category: AppCategory | null,
): StatementTransaction[] {
  return transactions.map((transaction) => {
    if (transaction.id !== transactionId) {
      return transaction;
    }
    const { categoryOverride: _previous, ...rest } = transaction;
    return category ? { ...rest, categoryOverride: category } : rest;
  });
}
