import { monthBounds } from "./months";
import type { AppCategory } from "@/features/statements/statements.types";
import type {
  AnalyticsPeriod,
  AnalyticsTransaction,
  CardSpend,
  CategorySpend,
  MerchantSpend,
} from "@/features/analytics/analytics.types";

export function spendValue(transaction: AnalyticsTransaction): number {
  if (transaction.kind === "purchase" && transaction.direction === "debit") {
    return transaction.amountPaise;
  }
  if (transaction.kind === "refund" && transaction.direction === "credit") {
    return -transaction.amountPaise;
  }
  return 0;
}

export const isSpending = (transaction: AnalyticsTransaction) => spendValue(transaction) !== 0;

export type TransactionFilter = {
  period?: AnalyticsPeriod;
  cardId?: string | null;
  category?: AppCategory | null;
  search?: string;
};

export function filterTransactions(
  transactions: AnalyticsTransaction[],
  { period, cardId, category, search }: TransactionFilter,
): AnalyticsTransaction[] {
  const bounds = period?.kind === "month" ? monthBounds(period.month) : null;
  const query = search?.trim().toUpperCase() ?? "";

  return transactions.filter(
    (transaction) =>
      (!period ||
        (period.kind === "statement"
          ? transaction.statementId === period.statementId
          : transaction.date >= bounds!.start && transaction.date <= bounds!.end)) &&
      (!cardId || transaction.cardId === cardId) &&
      (!category || transaction.appCategory === category) &&
      (!query || transaction.description.toUpperCase().includes(query)),
  );
}

export function totalSpend(transactions: AnalyticsTransaction[]): number {
  return transactions.reduce((sum, transaction) => sum + spendValue(transaction), 0);
}

const sortByPaise = <T extends { paise: number }>(rows: T[]) =>
  rows.sort((a, b) => b.paise - a.paise);

export function spendByCategory(transactions: AnalyticsTransaction[]): CategorySpend[] {
  const totals = new Map<AppCategory, number>();
  for (const transaction of transactions) {
    if (transaction.appCategory && isSpending(transaction)) {
      totals.set(
        transaction.appCategory,
        (totals.get(transaction.appCategory) ?? 0) + spendValue(transaction),
      );
    }
  }
  return sortByPaise([...totals].map(([category, paise]) => ({ category, paise })));
}

export function spendByCard(transactions: AnalyticsTransaction[]): CardSpend[] {
  const totals = new Map<string, CardSpend>();
  for (const transaction of transactions.filter(isSpending)) {
    const current = totals.get(transaction.cardId) ?? {
      cardId: transaction.cardId,
      paise: 0,
      count: 0,
    };
    totals.set(transaction.cardId, {
      ...current,
      paise: current.paise + spendValue(transaction),
      count: current.count + 1,
    });
  }
  return sortByPaise([...totals.values()]);
}

export function spendByMerchant(transactions: AnalyticsTransaction[]): MerchantSpend[] {
  const totals = new Map<string, MerchantSpend>();
  for (const transaction of transactions.filter(isSpending)) {
    const merchant = transaction.merchant || transaction.description;
    const current = totals.get(merchant) ?? {
      merchant,
      name: transaction.merchant || transaction.description,
      paise: 0,
      count: 0,
    };
    totals.set(merchant, {
      ...current,
      paise: current.paise + spendValue(transaction),
      count: current.count + 1,
    });
  }
  return sortByPaise([...totals.values()]);
}

export function percentChange(current: number, previous: number): number | null {
  return previous > 0 ? Math.round(((current - previous) / previous) * 100) : null;
}

export function sharesOf<T extends { paise: number }>(rows: T[]): (T & { share: number })[] | null {
  const total = rows.reduce((sum, row) => sum + row.paise, 0);
  if (total <= 0 || rows.some((row) => row.paise < 0)) {
    return null;
  }
  return rows.map((row) => ({ ...row, share: row.paise / total }));
}
