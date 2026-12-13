import { router } from "expo-router";
import { Alert } from "react-native";
import { useUserIdentity } from "@/features/auth/hooks/use-user-identity";
import { CARD_HOME_MESSAGES, CARD_REMINDER_MESSAGES } from "@/features/cards/cards.messages";
import { formatDayMonth, formatDaysUntil, getUpcomingBill } from "@/features/cards/cards.utils";
import { useCards } from "@/features/cards/hooks/use-cards";
import { useCopyCardDetail } from "@/features/cards/hooks/use-copy-card-detail";
import { getGreeting } from "@/lib/format";
import { ensureNotificationPermission, scheduleTestNotification } from "@/lib/notifications";

/** Everything the Home screen shows: greeting, cards with quick copy, and the next bill. */
export function useWalletHome() {
  const { firstName, initials } = useUserIdentity();
  const { data: cards = [], isLoading, isError, refetch } = useCards();
  const { copyDetail, copied, copyError } = useCopyCardDetail();

  const upcomingBill = getUpcomingBill(cards);

  /** Development only: a sample reminder in ~5 s, using the next bill if there is one. */
  const sendTestNotification = async () => {
    if (!(await ensureNotificationPermission())) {
      Alert.alert(CARD_HOME_MESSAGES.notificationsOff, CARD_HOME_MESSAGES.notificationsOffBody);
      return;
    }
    const card = upcomingBill?.card;
    await scheduleTestNotification(
      card && upcomingBill
        ? {
            title: CARD_REMINDER_MESSAGES.title(
              [card.issuerName, card.cardName].filter(Boolean).join(" "),
              card.lastFour,
            ),
            body: CARD_REMINDER_MESSAGES.body(
              formatDaysUntil(upcomingBill.daysUntil),
              formatDayMonth(upcomingBill.dueDate),
            ),
          }
        : { title: CARD_REMINDER_MESSAGES.testTitle, body: CARD_REMINDER_MESSAGES.testBody },
    );
    Alert.alert(
      CARD_HOME_MESSAGES.testNotificationSent,
      CARD_HOME_MESSAGES.testNotificationSentBody,
    );
  };

  return {
    greeting: getGreeting(),
    firstName,
    initials,
    cards,
    isLoading,
    isError,
    retry: () => void refetch(),
    copyDetail: (...args: Parameters<typeof copyDetail>) => void copyDetail(...args),
    /** The field just copied on a given card, for its "copied" feedback. */
    getCopiedField: (cardId: string) => (copied?.cardId === cardId ? copied.field : null),
    copyError,
    upcomingBill,
    nextBillLabel: upcomingBill ? formatDaysUntil(upcomingBill.daysUntil) : null,
    openAddCard: () => router.push("/cards/add"),
    openCard: (cardId: string) => router.push({ pathname: "/cards/[cardId]", params: { cardId } }),
    openProfile: () => router.navigate("/profile"),
    /** Development builds only (see home.tsx). */
    sendTestNotification: () => void sendTestNotification().catch(() => undefined),
  };
}
