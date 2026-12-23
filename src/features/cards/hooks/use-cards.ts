import { useAuth } from "@/features/auth/hooks/use-auth";
import { skipToken, useQuery } from "@tanstack/react-query";
import { useVault } from "@/features/vault/hooks/use-vault";
import { fetchCards } from "@/features/cards/services/cards.service";

export function cardsQueryKey(userId: string | null) {
  return ["cards", userId] as const;
}

export function useCards() {
  const { status } = useVault();
  const { user } = useAuth();
  const userId = status === "unlocked" && user ? user.id : null;

  return useQuery({
    queryKey: cardsQueryKey(userId),
    queryFn: userId ? () => fetchCards(userId) : skipToken,
  });
}

export function useCard(cardId: string) {
  const query = useCards();
  return { ...query, data: query.data?.find((card) => card.id === cardId) };
}
