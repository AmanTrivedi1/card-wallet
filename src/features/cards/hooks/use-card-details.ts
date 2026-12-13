import { router } from "expo-router";
import { usePreventScreenCapture } from "expo-screen-capture";
import { useEffect, useState } from "react";
import { Alert, AppState } from "react-native";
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

  const removeCard = async (id: string) => {
    setActionError(undefined);
    try {
      await deleteCard.mutateAsync(id);
      router.dismissTo("/home");
    } catch {
      setActionError(CARD_ERROR_MESSAGES.deleteFailed);
    }
  };

  const confirmRemove = () => {
    if (!card) {
      return;
    }
    const cardTitle = [card.issuerName, card.cardName].filter(Boolean).join(" ");
    Alert.alert(
      CARD_DETAILS_MESSAGES.removeTitle,
      CARD_DETAILS_MESSAGES.removeBody(cardTitle, card.lastFour),
      [
        { text: CARD_DETAILS_MESSAGES.cancel, style: "cancel" },
        {
          text: CARD_DETAILS_MESSAGES.removeConfirm,
          style: "destructive",
          onPress: () => void removeCard(card.id),
        },
      ],
    );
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
    confirmRemove,
    isRemoving: deleteCard.isPending,
  };
}

export type CardDetailsState = ReturnType<typeof useCardDetails>;
