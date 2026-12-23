import { formatDayMonth, formatDaysUntil } from "@/utils/date";
import { REMINDER_HOUR } from "@/features/bills/bills.constants";
import type { BillReminder } from "@/features/bills/bill-reminders";
import { daysUntil, dueDateIn } from "@/features/bills/bill-schedule";
import { parseTripDate } from "@/features/split/groups/utils/trip-date";
import { CARD_REMINDER_MESSAGES } from "@/features/bills/bills.messages";
import type { RecurringBill } from "@/features/split/recurring/recurring.schemas";
import { RECURRING_MESSAGES } from "@/features/split/recurring/recurring.messages";
import {
  REMIND_DAYS_BEFORE,
  REMINDERS_PER_BILL,
} from "@/features/split/recurring/recurring.constants";

type Schedule = Pick<RecurringBill, "frequency" | "anchor_on" | "next_on" | "isMine">;
const STEP_DAYS = { weekly: 7, biweekly: 14 };
const STEP_MONTHS = { monthly: 1, yearly: 12 };

function upcomingDates({ frequency, anchor_on: anchorOn, next_on: nextOn }: Schedule): Date[] {
  const next = parseTripDate(nextOn);
  const anchor = parseTripDate(anchorOn);
  if (!next || !anchor) return [];
  return Array.from({ length: REMINDERS_PER_BILL }, (_, step) =>
    frequency === "weekly" || frequency === "biweekly"
      ? new Date(next.getFullYear(), next.getMonth(), next.getDate() + step * STEP_DAYS[frequency])
      : dueDateIn(
          next.getFullYear(),
          next.getMonth() + step * STEP_MONTHS[frequency],
          anchor.getDate(),
        ),
  );
}

export function planSharedReminders(bills: Schedule[], now = new Date()): BillReminder[] {
  const dueDates = bills.filter((bill) => bill.isMine).flatMap(upcomingDates);
  return dueDates.flatMap((dueDate) => {
    const fireAt = new Date(
      dueDate.getFullYear(),
      dueDate.getMonth(),
      dueDate.getDate() - REMIND_DAYS_BEFORE,
      REMINDER_HOUR,
    );
    if (fireAt <= now) return [];
    return {
      fireAt,
      dueDate,
      title: CARD_REMINDER_MESSAGES.title,
      body: RECURRING_MESSAGES.reminder(
        formatDaysUntil(daysUntil(dueDate, fireAt)),
        formatDayMonth(dueDate),
      ),
    };
  });
}
