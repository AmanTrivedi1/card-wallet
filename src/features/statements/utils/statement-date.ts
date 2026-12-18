import { formatDayMonth } from "@/utils/date";

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** Day-first dates as Indian banks print them: 08/11/2026, 08-11-26, 08 Nov 2026, 8-Nov-26. */
export const DATE_SOURCE = String.raw`\d{1,2}[/.-]\d{1,2}[/.-](?:\d{4}|\d{2})|\d{1,2}[ -](?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*,?[ -](?:\d{4}|\d{2})`;

const NUMERIC_DATE = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})$/;
const NAMED_DATE = /^(\d{1,2})[ -]([a-z]{3,9}),?[ -](\d{4}|\d{2})$/i;
const DATES_IN_TEXT = new RegExp(`(?:^|[^\\d])(${DATE_SOURCE})(?!\\d)`, "gi");
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

const toFullYear = (year: string) => (year.length === 2 ? 2000 + Number(year) : Number(year));

const toIsoDate = (day: number, month: number, year: number): string | null => {
  const date = new Date(Date.UTC(year, month - 1, day));
  const isReal =
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;

  return isReal
    ? `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
    : null;
};

/** Converts a printed day-first date to ISO "yyyy-mm-dd". Rejects impossible dates such as 31/02. */
export function parseStatementDate(text: string): string | null {
  const trimmed = text.trim();
  const numeric = NUMERIC_DATE.exec(trimmed);
  if (numeric) {
    return toIsoDate(Number(numeric[1]), Number(numeric[2]), toFullYear(numeric[3]!));
  }

  const named = NAMED_DATE.exec(trimmed);
  const month = named ? MONTHS.indexOf(named[2]!.slice(0, 3).toLowerCase()) + 1 : 0;
  return named && month > 0 ? toIsoDate(Number(named[1]), month, toFullYear(named[3]!)) : null;
}

/** Every valid date in a line of text, left to right, as ISO dates. */
export function findDates(text: string): string[] {
  return [...text.matchAll(DATES_IN_TEXT)]
    .map((match) => parseStatementDate(match[1]!))
    .filter((date): date is string => date !== null);
}

/** Local calendar date for display. Expects an ISO date produced by `parseStatementDate`. */
export function toLocalDate(isoDate: string): Date {
  const [, year, month, day] = ISO_DATE.exec(isoDate) ?? [];
  return new Date(Number(year), Number(month) - 1, Number(day));
}

export function formatStatementDate(isoDate: string): string {
  const date = toLocalDate(isoDate);
  return `${formatDayMonth(date)} ${date.getFullYear()}`;
}

/** "9 Nov – 7 Dec 2026", or "28 Dec 2026 – 27 Jan 2027" across years. */
export function formatStatementPeriod(start: string, end: string): string {
  const startDate = toLocalDate(start);
  const endDate = toLocalDate(end);
  const startLabel =
    startDate.getFullYear() === endDate.getFullYear()
      ? formatDayMonth(startDate)
      : formatStatementDate(start);

  return `${startLabel} – ${formatStatementDate(end)}`;
}
