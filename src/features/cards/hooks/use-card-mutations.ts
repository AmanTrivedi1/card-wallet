import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createCard, deleteCard, updateCard } from "@/features/cards/cards.service";
import type { PaymentCardInput } from "@/features/cards/cards.types";
import { CARDS_QUERY_KEY } from "@/features/cards/hooks/use-cards";
import { useVault } from "@/features/vault/providers/vault-provider";

/** Encrypts and saves a new card, then refreshes the list. */
export function useCreateCard() {
  const { getVaultKey } = useVault();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: PaymentCardInput) => createCard(input, getVaultKey()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CARDS_QUERY_KEY }),
  });
}

export function useUpdateCard() {
  const { getVaultKey } = useVault();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ cardId, input }: { cardId: string; input: PaymentCardInput }) =>
      updateCard(cardId, input, getVaultKey()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CARDS_QUERY_KEY }),
  });
}

export function useDeleteCard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (cardId: string) => deleteCard(cardId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CARDS_QUERY_KEY }),
  });
}
