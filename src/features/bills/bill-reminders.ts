import { CARD_REMINDER_MESSAGES } from "./bills.messages";
import type { PaymentCard } from "@/features/cards/cards.types";
import { REMINDER_HOUR, REMINDERS_PER_CARD } from "./bills.constants";
import { daysUntil, dueDateIn, formatDayMonth, formatDaysUntil, toIsoDate } from "@/utils/date";

export type BillReminder = {
  fireAt: Date;
  dueDate: Date;
  title: string;
  body: string;
};

export function planBillReminders(cards: PaymentCard[], now = new Date()): BillReminder[] {
  const reminders: BillReminder[] = [];

  for (const card of cards) {
    if (card.cardType !== "credit" || card.dueDay === null || !card.reminderEnabled) {
      continue;
    }

    let planned = 0;

    for (
      let offset = 0;
      planned < REMINDERS_PER_CARD && offset <= REMINDERS_PER_CARD + 1;
      offset++
    ) {
      const dueDate = dueDateIn(now.getFullYear(), now.getMonth() + offset, card.dueDay);
      const fireAt = new Date(
        dueDate.getFullYear(),
        dueDate.getMonth(),
        dueDate.getDate() - card.reminderDaysBefore,
        REMINDER_HOUR,
      );
      if (fireAt <= now || toIsoDate(dueDate) === card.paidDueDate) {
        continue;
      }

      reminders.push({
        fireAt,
        dueDate,
        title: CARD_REMINDER_MESSAGES.title,
        body: CARD_REMINDER_MESSAGES.body(
          formatDaysUntil(daysUntil(dueDate, fireAt)),
          formatDayMonth(dueDate),
        ),
      });
      planned++;
    }
  }

  return reminders;
}
