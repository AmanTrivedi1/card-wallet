import { toIsoDate } from "@/utils/date";

export function parseTripDate(value?: string) {
  if (!value) return undefined;
  const date = new Date(value + "T12:00:00");
  return toIsoDate(date) === value ? date : undefined;
}

export function formatTripRange(start: string, end: string) {
  const from = parseTripDate(start);
  const to = parseTripDate(end);
  if (!from || !to) return "";
  const sameYear = from.getFullYear() === to.getFullYear();
  const sameMonth = sameYear && from.getMonth() === to.getMonth();
  const format = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: sameYear ? undefined : "numeric",
  });
  if (start === end) return format.format(from);
  return (sameMonth ? from.getDate() : format.format(from)) + "–" + format.format(to);
}

export function initialTripDate(value?: Date, minimum?: Date, maximum?: Date) {
  const date = value ?? new Date();
  if (minimum && date < minimum) return minimum;
  if (maximum && date > maximum) return maximum;
  return date;
}
