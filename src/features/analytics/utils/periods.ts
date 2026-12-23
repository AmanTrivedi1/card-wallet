import { coveredMonths } from "./coverage";
import { formatMonth, isMonthKey } from "./months";
import { formatStatementPeriod } from "@/features/statements/utils/statement-date";
import type {
  AnalyticsPeriod,
  MonthKey,
  StatementSpan,
} from "@/features/analytics/analytics.types";

export type PeriodOption = { id: string; label: string; period: AnalyticsPeriod };

const monthOption = (month: MonthKey): PeriodOption => ({
  id: `month:${month}`,
  label: formatMonth(month),
  period: { kind: "month", month },
});

export function periodOptions(spans: StatementSpan[], includeStatements: boolean): PeriodOption[] {
  const months = coveredMonths(spans).map(monthOption);
  if (!includeStatements) {
    return months;
  }
  const statements = [...spans]
    .sort((a, b) => b.end.localeCompare(a.end))
    .map((span) => ({
      id: `statement:${span.statementId}`,
      label: formatStatementPeriod(span.start, span.end),
      period: {
        kind: "statement",
        statementId: span.statementId,
        start: span.start,
        end: span.end,
      } as const,
    }));
  return [...months, ...statements];
}

export const periodId = (period: AnalyticsPeriod) =>
  period.kind === "month" ? `month:${period.month}` : `statement:${period.statementId}`;

export const periodLabel = (period: AnalyticsPeriod) =>
  period.kind === "month"
    ? formatMonth(period.month)
    : formatStatementPeriod(period.start, period.end);

export function initialMonth(value: unknown, months: MonthKey[]): MonthKey | null {
  return isMonthKey(value) && months.includes(value) ? value : (months[0] ?? null);
}
