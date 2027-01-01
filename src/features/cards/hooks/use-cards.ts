import { skipToken, useQuery } from "@tanstack/react-query";
import { fetchCards } from "@/features/cards/services/cards.service";
import { useUnlockedUserId } from "@/features/vault/hooks/use-unlocked-user-id";

export function cardsQueryKey(userId: string | null) {
  return ["cards", userId] as const;
}

export function useCards() {
  const userId = useUnlockedUserId();

  return useQuery({
    queryKey: cardsQueryKey(userId),
    queryFn: userId ? () => fetchCards(userId) : skipToken,
  });
}

export function useCard(cardId: string) {
  const query = useCards();
  return { ...query, data: query.data?.find((card) => card.id === cardId) };
}
