import { router } from "expo-router";
import { getSharedReminderDays, getUpcomingBills } from "@/features/bills/bill-schedule";
import { useCards } from "@/features/cards/hooks/use-cards";
import { formatMonthYear } from "@/utils/date";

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
