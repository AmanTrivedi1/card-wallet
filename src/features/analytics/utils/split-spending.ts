import type { MonthKey } from "@/features/analytics/analytics.types";
import type { buildBalances } from "@/features/split/balances/utils/balances";
import type { Currency } from "@/features/split/shared/currencies";
import type { SpendingRow } from "@/features/split/spending/spending.schemas";
import { trailingMonths } from "./months";

const TREND_MONTHS = 6;

export type SplitSpendingFilter = {
  groupId: string | null;
  month: MonthKey | null;
  currency: Currency;
};
type SplitCategory = SpendingRow["category"];

export function inGroup(rows: SpendingRow[], groupId: string | null) {
  return groupId ? rows.filter((row) => row.ledger_id === groupId) : rows;
}

export function currenciesIn(rows: SpendingRow[]): Currency[] {
  const codes = Array.from(new Set(rows.map((row) => row.currency))).sort();
  return codes.includes("INR") ? ["INR", ...codes.filter((code) => code !== "INR")] : codes;
}

export function filterSpending(
  rows: SpendingRow[],
  { groupId, month, currency }: SplitSpendingFilter,
) {
  return inGroup(rows, groupId).filter(
    (row) => row.currency === currency && (!month || row.month === month),
  );
}

export function sumSpending(rows: SpendingRow[]) {
  const sum = (key: "total_minor" | "paid_minor" | "share_minor") =>
    rows.reduce((total, row) => total + row[key], 0);
  return { total: sum("total_minor"), paid: sum("paid_minor"), share: sum("share_minor") };
}

export function shareByCategory(rows: SpendingRow[]) {
  const totals = new Map<SplitCategory, number>();
  for (const { category, share_minor } of rows)
    totals.set(category, (totals.get(category) ?? 0) + share_minor);
  return Array.from(totals, ([category, paise]) => ({ category, paise }))
    .filter((row) => row.paise !== 0)
    .sort((a, b) => b.paise - a.paise);
}

export function shareTrend(rows: SpendingRow[], month: MonthKey | null) {
  const latest = rows.reduce<MonthKey | null>(
    (last, row) => (last && last > row.month ? last : row.month),
    month,
  );
  if (!latest) return [];
  const recent = trailingMonths(latest, TREND_MONTHS);
  const months = month && !recent.includes(month) ? trailingMonths(month, TREND_MONTHS) : recent;
  return months.map((key) => ({
    month: key,
    paise: sumSpending(rows.filter((row) => row.month === key)).share,
    coverage: "complete" as const,
  }));
}

export function balanceIn(
  { groups, totals }: Pick<ReturnType<typeof buildBalances>, "groups" | "totals">,
  groupId: string | null,
  currency: Currency,
) {
  if (groupId) {
    const row = groups.get(groupId)?.find(({ ledger }) => ledger.currency === currency);
    if (!row) return 0;
    return row.ledger.available ? row.amount : null;
  }
  const total = totals.find((item) => item.currency === currency);
  if (!total) return 0;
  return total.available ? total.receive - total.owe : null;
}
