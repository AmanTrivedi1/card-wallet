import { useQuery } from "@tanstack/react-query";
import { fetchCards } from "@/features/cards/cards.service";
import { useVault } from "@/features/vault/providers/vault-provider";

/** TanStack Query key for the card list. Cleared when the vault locks or the user signs out. */
export const CARDS_QUERY_KEY = ["cards"] as const;

/** The user's cards (secrets still encrypted). Only loads while the vault is unlocked. */
export function useCards() {
  const { status } = useVault();

  return useQuery({
    queryKey: CARDS_QUERY_KEY,
    queryFn: fetchCards,
    enabled: status === "unlocked",
  });
}

/** One card from the cached list. */
export function useCard(cardId: string) {
  const query = useCards();
  return { ...query, data: query.data?.find((card) => card.id === cardId) };
}
