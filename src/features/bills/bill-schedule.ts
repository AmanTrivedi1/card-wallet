import type { PaymentCard } from "@/features/cards/cards.types";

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

export function daysUntil(date: Date, today = new Date()): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((startOfDay(date).getTime() - startOfDay(today).getTime()) / msPerDay);
}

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
