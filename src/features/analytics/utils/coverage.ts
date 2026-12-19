import type { MonthCoverage, MonthKey, StatementSpan } from "@/features/analytics/analytics.types";
import type { SavedStatement } from "@/features/statements/services/statements.service";
import { monthBounds, monthsBetween, shiftMonth, toMonthKey } from "./months";

const DAY_MS = 86_400_000;

const dayNumber = (isoDate: string) => {
  const [year, month, day] = isoDate.split("-").map(Number);
  return Date.UTC(year!, month! - 1, day!) / DAY_MS;
};

const fromDayNumber = (day: number) => new Date(day * DAY_MS).toISOString().slice(0, 10);

export function toStatementSpan(
  saved: Pick<SavedStatement, "id" | "cardId" | "periodStart" | "periodEnd">,
): StatementSpan {
  const end = saved.periodEnd;
  const monthEarlier = `${shiftMonth(toMonthKey(end), -1)}-${end.slice(8, 10)}`;
  const start =
    saved.periodStart ?? fromDayNumber(Math.min(dayNumber(monthEarlier), dayNumber(end)) + 1);
  return { statementId: saved.id, cardId: saved.cardId, start, end };
}

export function coveredMonths(spans: StatementSpan[]): MonthKey[] {
  const months = new Set<MonthKey>();
  for (const span of spans) {
    for (const month of monthsBetween(toMonthKey(span.start), toMonthKey(span.end))) {
      months.add(month);
    }
  }
  return [...months].sort().reverse();
}

function coveredDays(spans: StatementSpan[], first: number, last: number) {
  const days = new Set<number>();
  for (const span of spans) {
    for (
      let day = Math.max(first, dayNumber(span.start));
      day <= Math.min(last, dayNumber(span.end));
      day++
    ) {
      days.add(day);
    }
  }
  return days.size;
}

export function monthCoverage(
  spans: StatementSpan[],
  month: MonthKey,
  cardIds: readonly string[],
): MonthCoverage {
  const { start, end } = monthBounds(month);
  const first = dayNumber(start);
  const last = dayNumber(end);
  const length = last - first + 1;
  const perCard = cardIds.map((cardId) =>
    coveredDays(
      spans.filter((span) => span.cardId === cardId),
      first,
      last,
    ),
  );

  if (perCard.every((days) => days === 0)) {
    return "missing";
  }
  return perCard.every((days) => days === length) ? "complete" : "partial";
}
