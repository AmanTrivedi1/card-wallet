import type { NextBill } from "@/features/bills/bill-schedule";
import { formatPaise } from "@/features/statements/utils/money";
import { useTotalDue } from "@/features/statements/hooks/use-readable-statements";

export function useBillAmount(today: Date) {
  const getTotalDue = useTotalDue(today);

  return ({ card, dueDate }: NextBill): string | null => {
    const totalDue = getTotalDue(card.id, dueDate);
    return totalDue === null ? null : formatPaise(Math.max(0, totalDue));
  };
}
