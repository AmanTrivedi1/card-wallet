import { router } from "expo-router";
import { usePreventScreenCapture } from "expo-screen-capture";
import { useEffect, useState } from "react";
import { AppState } from "react-native";
import { REVEAL_TIMEOUT_MS } from "@/features/cards/cards.constants";
import { CARD_DETAILS_MESSAGES, CARD_ERROR_MESSAGES } from "@/features/cards/cards.messages";
import type { CardSecrets } from "@/features/cards/cards.types";
import { useDeleteCard } from "@/features/cards/hooks/use-card-mutations";
import { useCardSecrets } from "@/features/cards/hooks/use-card-secrets";
import { useCard } from "@/features/cards/hooks/use-cards";
import { useCopyCardDetail } from "@/features/cards/hooks/use-copy-card-detail";

/**
 * Card details: reveal the number and CVV for a short time, quick copy,
 * edit and remove. Screenshots are blocked while the screen is open.
 */
export function useCardDetails(cardId: string) {
  usePreventScreenCapture();
  const { data: card, isLoading, isError } = useCard(cardId);
  const { revealSecrets } = useCardSecrets();
  const { copyDetail, copied, copyError } = useCopyCardDetail();
  const deleteCard = useDeleteCard();
  const [revealed, setRevealed] = useState<CardSecrets | null>(null);
  const [actionError, setActionError] = useState<string>();
  const [isRemoveOpen, setIsRemoveOpen] = useState(false);

  // Hide revealed details again after a while…
  useEffect(() => {
    if (!revealed) {
      return;
    }
    const timeout = setTimeout(() => setRevealed(null), REVEAL_TIMEOUT_MS);
    return () => clearTimeout(timeout);
  }, [revealed]);

  // …and as soon as the app leaves the screen (app switcher, home button).
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") {
        setRevealed(null);
      }
    });
    return () => subscription.remove();
  }, []);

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
      await deleteCard.mutateAsync(card.id);
      setIsRemoveOpen(false);
      router.dismissTo("/home");
    } catch {
      setIsRemoveOpen(false);
      setActionError(CARD_ERROR_MESSAGES.deleteFailed);
    }
  };

  return {
    card,
    isLoading,
    isError,
    revealed,
    toggleReveal,
    copyDetail: (...args: Parameters<typeof copyDetail>) => void copyDetail(...args),
    copiedField: copied && copied.cardId === cardId ? copied.field : null,
    error: actionError ?? copyError,
    openEdit: () => router.push({ pathname: "/cards/edit/[cardId]", params: { cardId } }),
    isRemoveOpen,
    openRemove: () => setIsRemoveOpen(true),
    closeRemove: () => setIsRemoveOpen(false),
    removeCard: () => void removeCard(),
    isRemoving: deleteCard.isPending,
    removeMessage: card
      ? CARD_DETAILS_MESSAGES.removeBody(
          [card.issuerName, card.cardName].filter(Boolean).join(" "),
          card.lastFour,
        )
      : "",
  };
}

export type CardDetailsState = ReturnType<typeof useCardDetails>;
