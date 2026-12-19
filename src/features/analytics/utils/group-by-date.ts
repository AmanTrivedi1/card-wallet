import type { AnalyticsTransaction } from "@/features/analytics/analytics.types";

export type TransactionListItem =
  | { type: "date"; key: string; date: string }
  | { type: "transaction"; key: string; transaction: AnalyticsTransaction };

export function groupByDate(transactions: AnalyticsTransaction[]): TransactionListItem[] {
  const items: TransactionListItem[] = [];
  let currentDate: string | null = null;

  for (const transaction of [...transactions].sort((a, b) => b.date.localeCompare(a.date))) {
    if (transaction.date !== currentDate) {
      currentDate = transaction.date;
      items.push({ type: "date", key: `date:${transaction.date}`, date: transaction.date });
    }
    items.push({ type: "transaction", key: transaction.key, transaction });
  }
  return items;
}
