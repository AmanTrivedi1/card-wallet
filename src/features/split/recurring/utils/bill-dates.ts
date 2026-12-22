import { parseTripDate } from "@/features/split/groups/utils/trip-date";
import { formatDayMonth } from "@/utils/date";

export function formatBillDate(value: string) {
  const date = parseTripDate(value);
  return date ? formatDayMonth(date) + " " + date.getFullYear() : value;
}
