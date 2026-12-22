import type { MonthKey } from "@/features/analytics/analytics.types";
import type { SharedPurchase } from "@/features/split/purchases/purchases.schemas";
import type { CardPurchase } from "@/features/split/purchases/purchases.types";
import { toMonthKey } from "./months";

export type SharedSpend = CardPurchase & { shared: SharedPurchase };

export function summarizeSharedSpending(purchases: CardPurchase[], month: MonthKey) {
  const items = purchases.filter(
    (purchase): purchase is SharedSpend =>
      purchase.shared !== null && toMonthKey(purchase.date) === month,
  );
  return {
    items,
    chargedPaise: items.reduce((sum, item) => sum + item.amountPaise, 0),
    sharePaise: items.reduce((sum, item) => sum + item.shared.share_minor, 0),
  };
}
