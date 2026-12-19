import type { MonthKey } from "@/features/analytics/analytics.types";
import { formatMonthYear, formatShortMonth } from "@/utils/date";

const MONTH_KEY = /^(\d{4})-(0[1-9]|1[0-2])$/;

const parse = (month: MonthKey) => {
  const [, year, value] = MONTH_KEY.exec(month) ?? [];
  return { year: Number(year), month: Number(value) };
};

const toKey = (year: number, month: number): MonthKey =>
  `${year}-${String(month).padStart(2, "0")}`;

export function isMonthKey(value: unknown): value is MonthKey {
  return typeof value === "string" && MONTH_KEY.test(value);
}

export function toMonthKey(isoDate: string): MonthKey {
  return isoDate.slice(0, 7);
}

export function shiftMonth(month: MonthKey, delta: number): MonthKey {
  const { year, month: value } = parse(month);
  const date = new Date(Date.UTC(year, value - 1 + delta, 1));
  return toKey(date.getUTCFullYear(), date.getUTCMonth() + 1);
}

export function monthBounds(month: MonthKey): { start: string; end: string } {
  const { year, month: value } = parse(month);
  const lastDay = new Date(Date.UTC(year, value, 0)).getUTCDate();
  return { start: `${month}-01`, end: `${month}-${String(lastDay).padStart(2, "0")}` };
}

export function trailingMonths(end: MonthKey, count: number): MonthKey[] {
  return Array.from({ length: count }, (_, index) => shiftMonth(end, index - count + 1));
}

export function monthsBetween(start: MonthKey, end: MonthKey): MonthKey[] {
  const months: MonthKey[] = [];
  for (let month = start; month <= end; month = shiftMonth(month, 1)) {
    months.push(month);
  }
  return months;
}

const toLocalDate = (month: MonthKey) => {
  const { year, month: value } = parse(month);
  return new Date(year, value - 1, 1);
};

export const formatMonth = (month: MonthKey) => formatMonthYear(toLocalDate(month));

export const formatMonthShort = (month: MonthKey) => formatShortMonth(toLocalDate(month));
