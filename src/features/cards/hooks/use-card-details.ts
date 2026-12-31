import { toast } from "@/lib/toast";
import { useCard } from "./use-cards";
import { AppState } from "react-native";
import { useCardSecrets } from "./use-card-secrets";
import { router, useFocusEffect } from "expo-router";
import { useDeleteCard } from "./use-card-mutations";
import { useCallback, useEffect, useState } from "react";
import { useCopyCardDetail } from "./use-copy-card-detail";
import type { CardSecrets } from "@/features/cards/cards.types";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";
import { REVEAL_TIMEOUT_MS } from "@/features/cards/cards.constants";
import {
  CARD_DETAILS_MESSAGES,
  CARD_ERROR_MESSAGES,
  CARD_TOAST_MESSAGES,
} from "@/features/cards/cards.messages";

export function useCardDetails(cardId: string) {
  useSensitiveScreen();
  const { data: card, isLoading, isError, refetch } = useCard(cardId);
  const { revealSecrets } = useCardSecrets();
  const { copyDetail, copied, copyError } = useCopyCardDetail();
  const deleteCard = useDeleteCard();
  const [revealed, setRevealed] = useState<CardSecrets | null>(null);
  const [actionError, setActionError] = useState<string>();
  const [isRemoveOpen, setIsRemoveOpen] = useState(false);

  useEffect(() => {
    if (!revealed) {
      return;
    }
    const timeout = setTimeout(() => setRevealed(null), REVEAL_TIMEOUT_MS);
    return () => clearTimeout(timeout);
  }, [revealed]);

  useFocusEffect(
    useCallback(() => {
      const subscription = AppState.addEventListener("change", (state) => {
        if (state !== "active") {
          setRevealed(null);
        }
      });
      return () => {
        subscription.remove();
        setRevealed(null);
      };
    }, []),
  );

  const toggleReveal = () => {
    if (revealed) {
      setRevealed(null);
      return;
    }
    if (!card) {
      return;
    }
    setActionError(undefined);
    try {
      setRevealed(revealSecrets(card));
    } catch {
      setActionError(CARD_ERROR_MESSAGES.decryptFailed);
    }
  };

  const removeCard = async () => {
    if (!card) {
      return;
    }
    setActionError(undefined);
    try {
      await deleteCard.remove(card.id);
      setIsRemoveOpen(false);
      router.dismissTo("/home");
      toast.add({ title: CARD_TOAST_MESSAGES.removed });
    } catch {
      setIsRemoveOpen(false);
      setActionError(CARD_ERROR_MESSAGES.deleteFailed);
    }
  };

  return {
    card,
    isLoading,
    isError,
    retry: () => void refetch(),
    revealed,
    toggleReveal,
    copyDetail: (...args: Parameters<typeof copyDetail>) => void copyDetail(...args),
    copiedField: copied && copied.cardId === cardId ? copied.field : null,
    error: actionError ?? copyError,
    openEdit: () => router.navigate({ pathname: "/cards/edit/[cardId]", params: { cardId } }),
    openStatementImport: () =>
      router.navigate({ pathname: "/statements/import", params: { cardId } }),
    isRemoveOpen,
    openRemove: () => setIsRemoveOpen(true),
    closeRemove: () => setIsRemoveOpen(false),
    removeCard: () => void removeCard(),
    isRemoving: deleteCard.isPending,
    removeMessage: card
      ? (card.cardType === "credit"
          ? CARD_DETAILS_MESSAGES.removeCreditBody
          : CARD_DETAILS_MESSAGES.removeBody)(
          [card.issuerName, card.cardName].filter(Boolean).join(" "),
          card.lastFour,
        )
      : "",
  };
}

export type CardDetailsState = ReturnType<typeof useCardDetails>;
