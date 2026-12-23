import { router } from "expo-router";
import { Linking } from "react-native";
import { useBillDate } from "./use-bill-date";
import { formatMonthYear } from "@/utils/date";
import { useRemindersBlocked } from "./use-reminder-sync";
import { useCards } from "@/features/cards/hooks/use-cards";
import { getSharedReminderDays, getUpcomingBills } from "@/features/bills/bill-schedule";

export function useBills() {
  const today = new Date(useBillDate());
  const {
    data: cards = [],
    isLoading,
    isLoadingError,
    isRefetchError,
    isFetching,
    refetch,
  } = useCards();

  const reminderDays = getSharedReminderDays(cards);
  const areRemindersBlocked = useRemindersBlocked() && reminderDays !== null;

  return {
    monthLabel: formatMonthYear(today),
    bills: getUpcomingBills(cards, today),
    reminderDays,
    areRemindersBlocked,
    openNotificationSettings: () => void Linking.openSettings().catch(() => undefined),
    isLoading,
    isLoadingError,
    isRefetchError,
    isRetrying: isFetching,
    retry: () => void refetch(),
    hasCards: cards.length > 0,
    openWallet: () => router.navigate("/home"),
    openAddCard: () => router.navigate("/cards/add"),
    openCard: (cardId: string) =>
      router.navigate({ pathname: "/cards/[cardId]", params: { cardId } }),
  };
}
