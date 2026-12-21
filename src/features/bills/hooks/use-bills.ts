import { router } from "expo-router";
import { getSharedReminderDays, getUpcomingBills } from "@/features/bills/bill-schedule";
import { useCards } from "@/features/cards/hooks/use-cards";
import { formatMonthYear } from "@/utils/date";
import { useBillDate } from "./use-bill-date";

export function useBills() {
  const today = new Date(useBillDate());
  const { data: cards = [], isLoading, isLoadingError, isRefetchError, refetch } = useCards();

  return {
    monthLabel: formatMonthYear(today),
    bills: getUpcomingBills(cards, today),
    reminderDays: getSharedReminderDays(cards),
    isLoading,
    isLoadingError,
    isRefetchError,
    retry: () => void refetch(),
    openCard: (cardId: string) =>
      router.navigate({ pathname: "/cards/[cardId]", params: { cardId } }),
  };
}
