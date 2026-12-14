import { useQuery } from "@tanstack/react-query";
import { fetchCards } from "@/features/cards/services/cards.service";
import { useVault } from "@/features/vault/providers/vault-provider";

export const CARDS_QUERY_KEY = ["cards"] as const;

export function useCards() {
  const { status } = useVault();

  return useQuery({
    queryKey: CARDS_QUERY_KEY,
    queryFn: fetchCards,
    enabled: status === "unlocked",
  });
}

export function useCard(cardId: string) {
  const query = useCards();
  return { ...query, data: query.data?.find((card) => card.id === cardId) };
}
