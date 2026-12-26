import { router } from "expo-router";
import { Alert } from "react-native";
import { getGreeting } from "@/utils/format";
import { useCards } from "@/features/cards/hooks/use-cards";
import { formatDayMonth, formatDaysUntil } from "@/utils/date";
import { getNextUnpaidBill } from "@/features/bills/bill-schedule";
import { useBillDate } from "@/features/bills/hooks/use-bill-date";
import { CARD_HOME_MESSAGES } from "@/features/cards/cards.messages";
import { useBillAmount } from "@/features/bills/hooks/use-bill-amount";
import { CARD_REMINDER_MESSAGES } from "@/features/bills/bills.messages";
import { useUserIdentity } from "@/features/auth/hooks/use-user-identity";
import { useCopyCardDetail } from "@/features/cards/hooks/use-copy-card-detail";
import { ensureNotificationPermission, scheduleTestNotification } from "@/lib/notifications";

export function useWalletHome() {
  const { firstName } = useUserIdentity();
  const today = new Date(useBillDate());
  const {
    data: cards = [],
    isLoading,
    isLoadingError,
    isRefetchError,
    isFetching,
    refetch,
  } = useCards();
  const { copyDetail, copied, copyError } = useCopyCardDetail();

  const upcomingBill = getNextUnpaidBill(cards, today);
  const getAmount = useBillAmount(today);

  const sendTestNotification = async () => {
    if (!(await ensureNotificationPermission())) {
      Alert.alert(CARD_HOME_MESSAGES.notificationsOff, CARD_HOME_MESSAGES.notificationsOffBody);
      return;
    }
    await scheduleTestNotification(
      upcomingBill
        ? {
            title: CARD_REMINDER_MESSAGES.title,
            body: CARD_REMINDER_MESSAGES.body(
              formatDaysUntil(upcomingBill.daysUntil),
              formatDayMonth(upcomingBill.dueDate),
            ),
          }
        : { title: CARD_REMINDER_MESSAGES.title, body: CARD_REMINDER_MESSAGES.testBody },
    );
    Alert.alert(
      CARD_HOME_MESSAGES.testNotificationSent,
      CARD_HOME_MESSAGES.testNotificationSentBody,
    );
  };

  return {
    greeting: getGreeting(),
    firstName,
    cards,
    isLoading,
    isLoadingError,
    isRefetchError,
    isRetrying: isFetching,
    retry: () => void refetch(),
    copyDetail: (...args: Parameters<typeof copyDetail>) => void copyDetail(...args),
    getCopiedField: (cardId: string) => (copied?.cardId === cardId ? copied.field : null),
    copyError,
    upcomingBill,
    upcomingBillAmount: upcomingBill ? getAmount(upcomingBill) : null,
    nextBillLabel: upcomingBill ? formatDaysUntil(upcomingBill.daysUntil) : null,
    openAddCard: () => router.navigate("/cards/add"),
    openCard: (cardId: string) =>
      router.navigate({ pathname: "/cards/[cardId]", params: { cardId } }),
    sendTestNotification: () => void sendTestNotification().catch(() => undefined),
  };
}
