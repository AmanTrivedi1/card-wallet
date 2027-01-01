import { router } from "expo-router";
import { Linking } from "react-native";
import { useBillDate } from "./use-bill-date";
import { formatMonthYear } from "@/utils/date";
import { useBillAmount } from "./use-bill-amount";
import { useBillPayment } from "./use-bill-payment";
import { useCards } from "@/features/cards/hooks/use-cards";
import { CARD_BILLS_MESSAGES } from "@/features/bills/bills.messages";
import { useNotificationsBlocked } from "@/lib/use-notifications-blocked";
import { getSharedReminderDays, getUpcomingBills, type Bill } from "@/features/bills/bill-schedule";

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

  const getAmount = useBillAmount(today);
  const { togglePaid, undoingId, undoError, openBillId, sheet } = useBillPayment();
  // A bill stays in place until its sheet closes, so people see it move to Paid.
  const bills = getUpcomingBills(cards, today).map((bill): Bill => ({
    ...bill,
    isPaid: bill.isPaid && bill.card.id !== openBillId,
    amount: getAmount(bill),
  }));

  const reminderDays = getSharedReminderDays(cards);
  const areRemindersBlocked = useNotificationsBlocked() && reminderDays !== null;

  return {
    monthLabel: formatMonthYear(today),
    hasBills: bills.length > 0,
    unpaid: bills.filter((bill) => !bill.isPaid),
    paid: bills.filter((bill) => bill.isPaid),
    togglePaid,
    undoingId,
    undoError,
    paySheet: sheet,
    reminderInfo:
      reminderDays === null || areRemindersBlocked
        ? null
        : CARD_BILLS_MESSAGES.reminderInfo(reminderDays),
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
    openBill: ({ card }: Bill) =>
      router.navigate({ pathname: "/cards/[cardId]", params: { cardId: card.id } }),
  };
}
