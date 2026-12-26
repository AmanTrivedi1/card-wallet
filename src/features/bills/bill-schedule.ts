import type { PaymentCard } from "@/features/cards/cards.types";
import { daysUntil, getNextDueDate, getNextUnpaidDueDate } from "@/utils/date";

export type UpcomingBill = {
  card: PaymentCard;
  dueDate: Date;
  daysUntil: number;
  isPaid: boolean;
  nextUnpaidDate: Date;
};

export function getUpcomingBills(cards: PaymentCard[], today = new Date()): UpcomingBill[] {
  return cards
    .flatMap((card) => {
      if (card.cardType !== "credit" || card.dueDay === null) return [];
      const dueDate = getNextDueDate(card.dueDay, today);
      const nextUnpaidDate = getNextUnpaidDueDate(card.dueDay, card.paidDueDate, today);
      return {
        card,
        dueDate,
        daysUntil: daysUntil(dueDate, today),
        isPaid: nextUnpaidDate > dueDate,
        nextUnpaidDate,
      };
    })
    .sort((a, b) => a.daysUntil - b.daysUntil);
}

export type Bill = UpcomingBill & { amount: string | null };
export type NextBill = Pick<UpcomingBill, "card" | "dueDate" | "daysUntil">;

export function getNextUnpaidBill(cards: PaymentCard[], today = new Date()): NextBill | null {
  const [next] = getUpcomingBills(cards, today)
    .map(({ card, nextUnpaidDate }) => ({
      card,
      dueDate: nextUnpaidDate,
      daysUntil: daysUntil(nextUnpaidDate, today),
    }))
    .sort((a, b) => a.daysUntil - b.daysUntil);
  return next ?? null;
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
