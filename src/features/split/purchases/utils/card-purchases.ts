import type { ExpenseFormValues } from "@/features/split/expenses/expenses.schemas";
import type { Category } from "@/features/split/expenses/expenses.types";
import { SPLIT_CATEGORIES } from "@/features/split/purchases/purchases.constants";
import { PURCHASE_MESSAGES } from "@/features/split/purchases/purchases.messages";
import type { SharedPurchase } from "@/features/split/purchases/purchases.schemas";
import type { CardPurchase } from "@/features/split/purchases/purchases.types";
import { toAmountInput } from "@/features/split/shared/money";
import type { ReadableStatement } from "@/features/statements/hooks/use-readable-statements";
import {
  merchantKey,
  resolveCategory,
  type MerchantPreferences,
} from "@/features/statements/utils/categories";
import { purchaseSources } from "@/features/statements/utils/purchase-source";

function purchaseName(description: string) {
  const name = merchantKey(description)
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
  return name || PURCHASE_MESSAGES.unnamed;
}

/** Card purchases, newest first. One printed on two statements appears once. */
export function toCardPurchases(
  statements: ReadableStatement[],
  vaultKey: Uint8Array,
  preferences: MerchantPreferences,
  shared: SharedPurchase[],
): CardPurchase[] {
  const sharedBySource = new Map(shared.map((item) => [item.source, item]));
  const purchases = new Map<string, CardPurchase>();
  for (const { saved, payload } of statements) {
    const sources = purchaseSources(vaultKey, payload);
    for (const transaction of payload.transactions) {
      const source = sources.get(transaction.id);
      if (!source || purchases.has(source)) continue;
      purchases.set(source, {
        source,
        cardId: saved.cardId,
        date: transaction.date,
        name: purchaseName(transaction.description),
        amountPaise: transaction.amountPaise,
        category: resolveCategory(transaction, preferences) ?? "other",
        shared: sharedBySource.get(source) ?? null,
      });
    }
  }
  return [...purchases.values()].sort((a, b) => b.date.localeCompare(a.date));
}

export type PurchaseDraft = {
  source: string;
  values: ExpenseFormValues;
  category: Category;
};

/** The only details of a purchase that can reach a shared expense. */
export function toPurchaseDraft(purchase: CardPurchase): PurchaseDraft {
  return {
    source: purchase.source,
    values: {
      title: purchase.name,
      amount: toAmountInput(purchase.amountPaise, "INR"),
      currency: "INR",
      date: purchase.date,
      note: "",
    },
    category: SPLIT_CATEGORIES[purchase.category],
  };
}
