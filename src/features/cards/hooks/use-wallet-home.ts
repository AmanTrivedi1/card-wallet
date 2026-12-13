import { router } from "expo-router";
import { Alert } from "react-native";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { CARD_HOME_MESSAGES } from "@/features/cards/cards.messages";
import { formatDaysUntil, getUpcomingBill } from "@/features/cards/cards.utils";
import { useCards } from "@/features/cards/hooks/use-cards";
import { useCopyCardDetail } from "@/features/cards/hooks/use-copy-card-detail";
import { useVault } from "@/features/vault/providers/vault-provider";
import { getFirstName, getGreeting, getInitials } from "@/lib/format";

/** Everything the Home screen shows: greeting, cards with quick copy, and the next bill. */
export function useWalletHome() {
  const { user, signOut } = useAuth();
  const { lock } = useVault();
  const { data: cards = [], isLoading, isError, refetch } = useCards();
  const { copyDetail, copied, copyError } = useCopyCardDetail();

  const metadataName = user?.user_metadata?.full_name;
  const fullName = typeof metadataName === "string" && metadataName.trim() ? metadataName : "";
  const upcomingBill = getUpcomingBill(cards);

  const openAccountMenu = () => {
    Alert.alert(CARD_HOME_MESSAGES.accountMenuTitle, user?.email ?? undefined, [
      { text: CARD_HOME_MESSAGES.lockVault, onPress: lock },
      { text: CARD_HOME_MESSAGES.signOut, style: "destructive", onPress: () => void signOut() },
      { text: CARD_HOME_MESSAGES.cancel, style: "cancel" },
    ]);
  };

  return {
    greeting: getGreeting(),
    firstName: getFirstName(fullName) || (user?.email?.split("@")[0] ?? ""),
    initials: getInitials(fullName) || (user?.email?.[0]?.toUpperCase() ?? ""),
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
    openAccountMenu,
  };
}
