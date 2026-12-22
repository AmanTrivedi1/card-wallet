import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import type { HistoryEvent } from "@/features/split/expenses/expenses.schemas";
import { formatMoney } from "@/features/split/shared/money";
import { formatDayMonth } from "@/utils/date";

export function describeChanges(changes: HistoryEvent["changes"]) {
  if (!changes) return [];
  // Changes saved before other currencies existed are in rupees.
  const { currency = ["INR", "INR"] } = changes;
  const { title, total, date, category, method, note, payers, shares } = changes;
  const line = (label: string, pair?: string[]) => (pair ? [label + " " + pair.join(" → ")] : []);
  const labels = messages.changed;
  return [
    ...line(labels.title, title),
    ...line(
      labels.total,
      total?.map((amount, index) => formatMoney(amount, currency[index] ?? "INR")),
    ),
    ...line(labels.date, date),
    ...line(
      labels.category,
      category?.map((key) => messages.categories[key]),
    ),
    ...line(
      labels.method,
      method?.map((key) => messages.labels[key]),
    ),
    ...(note ? [labels.note] : []),
    ...(payers ? [labels.payers] : []),
    ...(shares ? [labels.shares] : []),
  ];
}

export function groupByDay<T extends { created_at: string }>(items: T[]) {
  const days: { key: string; label: string; items: T[] }[] = [];
  for (const item of items) {
    const date = new Date(item.created_at);
    const key = date.toDateString();
    const day = days.at(-1);
    if (day?.key === key) day.items.push(item);
    else days.push({ key, label: formatDayMonth(date) + " " + date.getFullYear(), items: [item] });
  }
  return days;
}
