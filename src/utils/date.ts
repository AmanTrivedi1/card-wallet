function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function dueDateIn(year: number, monthIndex: number, dueDay: number): Date {
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();
  return new Date(year, monthIndex, Math.min(dueDay, lastDay));
}

export function getNextDueDate(dueDay: number, today = new Date()): Date {
  const start = startOfDay(today);
  const thisMonth = dueDateIn(start.getFullYear(), start.getMonth(), dueDay);
  return thisMonth >= start
    ? thisMonth
    : dueDateIn(start.getFullYear(), start.getMonth() + 1, dueDay);
}

export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, "0")}`;
}

export function getNextUnpaidDueDate(
  dueDay: number,
  paidDueDate: string | null,
  today = new Date(),
): Date {
  const dueDate = getNextDueDate(dueDay, today);
  return toIsoDate(dueDate) === paidDueDate
    ? dueDateIn(dueDate.getFullYear(), dueDate.getMonth() + 1, dueDay)
    : dueDate;
}

export function daysUntil(date: Date, today = new Date()): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((startOfDay(date).getTime() - startOfDay(today).getTime()) / msPerDay);
}

export function formatOrdinal(day: number): string {
  const remainder = day % 100;
  if (remainder >= 11 && remainder <= 13) {
    return `${day}th`;
  }

  switch (day % 10) {
    case 1:
      return `${day}st`;
    case 2:
      return `${day}nd`;
    case 3:
      return `${day}rd`;
    default:
      return `${day}th`;
  }
}

export function formatDaysUntil(days: number): string {
  if (days <= 0) {
    return "today";
  }
  return days === 1 ? "tomorrow" : `in ${days} days`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const FULL_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function formatMonthYear(date: Date): string {
  return `${FULL_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatDayMonth(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

function formatDate(date: Date, now: Date): string {
  const year = date.getFullYear() === now.getFullYear() ? "" : ` ${date.getFullYear()}`;
  return `${formatDayMonth(date)}${year}`;
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function formatDateTime(date: Date, now = new Date()): string {
  return `${formatDate(date, now)}, ${formatTime(date)}`;
}

export function formatPastDay(date: Date, now = new Date()): string {
  const days = daysUntil(date, now);
  return days === 0 ? "Today" : days === -1 ? "Yesterday" : formatDate(date, now);
}

export function formatShortMonth(date: Date): string {
  return MONTHS[date.getMonth()]!;
}
