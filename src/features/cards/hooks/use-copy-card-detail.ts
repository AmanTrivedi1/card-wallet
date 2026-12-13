import { useEffect, useState } from "react";
import { CARD_ERROR_MESSAGES } from "@/features/cards/cards.messages";
import type { PaymentCard } from "@/features/cards/cards.types";
import { getCardDetailValue, type CardDetailField } from "@/features/cards/cards.utils";
import { useCardSecrets } from "@/features/cards/hooks/use-card-secrets";
import { copySensitiveText } from "@/lib/clipboard";

/** How long the "copied" message stays on screen. */
const COPIED_MESSAGE_MS = 2500;

type CopiedDetail = { cardId: string; field: CardDetailField };

/**
 * Quick copy for a card's number, CVV or expiry. Decrypts only the tapped
 * value, at tap time, copies it (clipboard clears after 30 s) and keeps nothing.
 */
export function useCopyCardDetail() {
  const { revealSecrets } = useCardSecrets();
  const [copied, setCopied] = useState<CopiedDetail | null>(null);
  const [copyError, setCopyError] = useState<string>();

  useEffect(() => {
    if (!copied) {
      return;
    }
    const timeout = setTimeout(() => setCopied(null), COPIED_MESSAGE_MS);
    return () => clearTimeout(timeout);
  }, [copied]);

  const copyDetail = async (card: PaymentCard, field: CardDetailField) => {
    setCopyError(undefined);
    try {
      await copySensitiveText(getCardDetailValue(revealSecrets(card), field));
      setCopied({ cardId: card.id, field });
    } catch {
      setCopyError(CARD_ERROR_MESSAGES.decryptFailed);
    }
  };

  return { copyDetail, copied, copyError };
}
