import { REMINDER_HOUR, REMINDERS_PER_CARD } from "./cards.constants";
import { CARD_REMINDER_MESSAGES } from "./cards.messages";
import type { PaymentCard } from "./cards.types";
import { daysUntil, dueDateIn, formatDayMonth, formatDaysUntil } from "./cards.utils";

/** One bill reminder to schedule on the phone. */
export type BillReminder = {
  cardId: string;
  fireAt: Date;
  dueDate: Date;
  title: string;
  body: string;
};

/**
 * The next bill reminders for every credit card with a bill day and the
 * reminder turned on: up to REMINDERS_PER_CARD each, at REMINDER_HOUR on
 * the day `reminderDaysBefore` days before the due date. Pure: no side effects.
 */
export function planBillReminders(cards: PaymentCard[], now = new Date()): BillReminder[] {
  const reminders: BillReminder[] = [];

  for (const card of cards) {
    if (card.cardType !== "credit" || card.dueDay === null || !card.reminderEnabled) {
      continue;
    }

    const cardTitle = [card.issuerName, card.cardName].filter(Boolean).join(" ");
    let planned = 0;
    // Look one extra month ahead: this month's reminder may already be past.
    for (let offset = 0; planned < REMINDERS_PER_CARD && offset <= REMINDERS_PER_CARD; offset++) {
      const dueDate = dueDateIn(now.getFullYear(), now.getMonth() + offset, card.dueDay);
      const fireAt = new Date(
        dueDate.getFullYear(),
        dueDate.getMonth(),
        dueDate.getDate() - card.reminderDaysBefore,
        REMINDER_HOUR,
      );
      if (fireAt <= now) {
        continue;
      }

      reminders.push({
        cardId: card.id,
        fireAt,
        dueDate,
        title: CARD_REMINDER_MESSAGES.title(cardTitle, card.lastFour),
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
