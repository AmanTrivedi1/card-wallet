import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { PaymentCardInput } from "@/features/cards/cards.types";
import { createCard, deleteCard, updateCard } from "@/features/cards/services/cards.service";
import { useVault } from "@/features/vault/providers/vault-provider";
import { CARDS_QUERY_KEY } from "./use-cards";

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
