import { daysUntil, getNextDueDate } from "@/utils/date";
import type { PaymentCard } from "@/features/cards/cards.types";

export type UpcomingBill = {
  card: PaymentCard;
  dueDate: Date;
  daysUntil: number;
};

export function getUpcomingBills(cards: PaymentCard[], today = new Date()): UpcomingBill[] {
  return cards
    .filter((card) => card.cardType === "credit" && card.dueDay !== null)
    .map((card) => {
      const dueDate = getNextDueDate(card.dueDay!, today);
      return { card, dueDate, daysUntil: daysUntil(dueDate, today) };
    })
    .sort((a, b) => a.daysUntil - b.daysUntil);
}

export function getUpcomingBill(cards: PaymentCard[], today = new Date()): UpcomingBill | null {
  return getUpcomingBills(cards, today)[0] ?? null;
}

export function getSharedReminderDays(cards: PaymentCard[]): number | "mixed" | null {
  const days = new Set(
    cards
      .filter((card) => card.cardType === "credit" && card.dueDay !== null && card.reminderEnabled)
      .map((card) => card.reminderDaysBefore),
  );
  if (days.size === 0) {
    return null;
  }
  return days.size === 1 ? [...days][0]! : "mixed";
}
