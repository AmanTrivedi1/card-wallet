import { useState } from "react";
import { randomUUID } from "expo-crypto";
import { cardsQueryKey } from "./use-cards";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useVault } from "@/features/vault/hooks/use-vault";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { PaymentCardInput } from "@/features/cards/cards.types";
import {
  createCard,
  deleteCard,
  setPaidDueDate,
  toCardRow,
  updateCard,
  type EncryptedCardRow,
} from "@/features/cards/services/cards.service";

function useCardOwner() {
  const { user } = useAuth();
  const { getVaultKey } = useVault();
  const queryClient = useQueryClient();

  const requireOwner = () => {
    if (!user) throw new Error("No signed-in user.");
    return { userId: user.id, vaultKey: getVaultKey() };
  };
  const invalidate = (userId: string) =>
    queryClient.invalidateQueries({ queryKey: cardsQueryKey(userId) });
  return { requireOwner, invalidate };
}

export function useSaveCard(cardId?: string) {
  const { requireOwner, invalidate } = useCardOwner();
  const [newCardId] = useState(() => randomUUID());
  const { mutateAsync } = useMutation({
    mutationFn: (row: EncryptedCardRow) =>
      cardId ? updateCard(cardId, row) : createCard(newCardId, row),
    onSuccess: (_, row) => invalidate(row.user_id),
  });

  return (input: PaymentCardInput) => {
    const { userId, vaultKey } = requireOwner();
    return mutateAsync(toCardRow(input, vaultKey, userId, cardId ?? newCardId));
  };
}

export function useSetPaidDueDate() {
  const { requireOwner, invalidate } = useCardOwner();
  const { mutateAsync } = useMutation({
    mutationFn: (paid: { cardId: string; userId: string; paidDueDate: string | null }) =>
      setPaidDueDate(paid.cardId, paid.userId, paid.paidDueDate),
    onSuccess: (_, { userId }) => invalidate(userId),
  });
  return async (cardId: string, paidDueDate: string | null) =>
    mutateAsync({ cardId, userId: requireOwner().userId, paidDueDate });
}

export function useDeleteCard() {
  const { requireOwner, invalidate } = useCardOwner();
  const { mutateAsync, isPending } = useMutation({
    mutationFn: ({ cardId, userId }: { cardId: string; userId: string }) =>
      deleteCard(cardId, userId),
    onSuccess: (_, { userId }) => invalidate(userId),
  });
  return {
    isPending,
    remove: (cardId: string) => mutateAsync({ cardId, userId: requireOwner().userId }),
  };
}
