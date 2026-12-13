import { router } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { CARD_HOME_MESSAGES } from "@/features/cards/cards.messages";
import { formatDaysUntil, getUpcomingBill } from "@/features/cards/cards.utils";
import { useCards } from "@/features/cards/hooks/use-cards";
import { useVault } from "@/features/vault/providers/vault-provider";
import { getFirstName, getGreeting, getInitials } from "@/lib/format";

/** Everything the Home screen shows: greeting, cards, the stack's front card and the next bill. */
export function useWalletHome() {
  const { user, signOut } = useAuth();
  const { lock } = useVault();
  const { data: cards = [], isLoading, isError, refetch } = useCards();
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);

  const metadataName = user?.user_metadata?.full_name;
  const fullName = typeof metadataName === "string" && metadataName.trim() ? metadataName : "";
  const upcomingBill = getUpcomingBill(cards);

  // The newest card is in front until the user taps another one.
  const frontCardId =
    cards.find((card) => card.id === selectedCardId)?.id ?? cards[cards.length - 1]?.id ?? null;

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
    frontCardId,
    selectCard: setSelectedCardId,
    upcomingBill,
    nextBillLabel: upcomingBill ? formatDaysUntil(upcomingBill.daysUntil) : null,
    openAddCard: () => router.push("/cards/add"),
    openAccountMenu,
  };
}
