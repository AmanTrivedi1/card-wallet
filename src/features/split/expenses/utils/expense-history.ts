import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import type { HistoryEvent } from "@/features/split/expenses/expenses.schemas";
import { formatDayMonth } from "@/utils/date";
import { formatAmount } from "./payments";

export function describeChanges(changes: HistoryEvent["changes"]) {
  if (!changes) return [];
  const { title, total, date, category, method, note, payers, shares } = changes;
  const line = (label: string, pair?: string[]) => (pair ? [label + " " + pair.join(" → ")] : []);
  const labels = messages.changed;
  return [
    ...line(labels.title, title),
    ...line(labels.total, total?.map(formatAmount)),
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

export function groupByDay(events: HistoryEvent[]) {
  const days: { key: string; label: string; events: HistoryEvent[] }[] = [];
  for (const event of events) {
    const date = new Date(event.created_at);
    const key = date.toDateString();
    const day = days.at(-1);
    if (day?.key === key) day.events.push(event);
    else
      days.push({ key, label: formatDayMonth(date) + " " + date.getFullYear(), events: [event] });
  }
  return days;
}
