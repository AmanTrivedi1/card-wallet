import { router } from "expo-router";
import {
  formatMonthYear,
  getSharedReminderDays,
  getUpcomingBills,
} from "@/features/cards/cards.utils";
import { useCards } from "@/features/cards/hooks/use-cards";

export function useBills() {
  const { data: cards = [], isLoading, isError, refetch } = useCards();

  return {
    monthLabel: formatMonthYear(new Date()),
    bills: getUpcomingBills(cards),
    reminderDays: getSharedReminderDays(cards),
    isLoading,
    isError,
    retry: () => void refetch(),
    openCard: (cardId: string) => router.push({ pathname: "/cards/[cardId]", params: { cardId } }),
  };
}
