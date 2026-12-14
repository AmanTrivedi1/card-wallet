import type { PaymentCard } from "@/features/cards/cards.types";
import { formatDayMonth, formatDaysUntil } from "@/utils/date";
import { daysUntil, dueDateIn } from "./bill-schedule";
import { REMINDER_HOUR, REMINDERS_PER_CARD } from "./bills.constants";
import { CARD_REMINDER_MESSAGES } from "./bills.messages";

export type BillReminder = {
  cardId: string;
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

    const cardTitle = [card.issuerName, card.cardName].filter(Boolean).join(" ");
    let planned = 0;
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
