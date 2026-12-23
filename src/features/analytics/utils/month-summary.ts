import { monthCoverage } from "./coverage";
import { shiftMonth, trailingMonths } from "./months";
import type {
  AnalyticsTransaction,
  MonthKey,
  StatementSpan,
} from "@/features/analytics/analytics.types";
import {
  filterTransactions,
  percentChange,
  spendByCard,
  spendByCategory,
  totalSpend,
} from "./aggregate";

type SummaryInput = {
  transactions: AnalyticsTransaction[];
  spans: StatementSpan[];
  cardIds: readonly string[];
  month: MonthKey;
  trendMonths: number;
};

export function summarizeMonth({ transactions, spans, cardIds, month, trendMonths }: SummaryInput) {
  const inMonth = (target: MonthKey) =>
    filterTransactions(transactions, { period: { kind: "month", month: target } });
  const coverageOf = (target: MonthKey) => monthCoverage(spans, target, cardIds);

  const current = inMonth(month);
  const previousMonth = shiftMonth(month, -1);
  const coverage = coverageOf(month);
  const totalPaise = totalSpend(current);
  const isComparable = coverage === "complete" && coverageOf(previousMonth) === "complete";

  return {
    month,
    totalPaise,
    coverage,
    previousMonth,
    changePercent: isComparable
      ? percentChange(totalPaise, totalSpend(inMonth(previousMonth)))
      : null,
    trend: trailingMonths(month, trendMonths).map((target) => ({
      month: target,
      paise: totalSpend(inMonth(target)),
      coverage: coverageOf(target),
    })),
    byCard: spendByCard(current),
    byCategory: spendByCategory(current),
  };
}

export type MonthSummary = ReturnType<typeof summarizeMonth>;
