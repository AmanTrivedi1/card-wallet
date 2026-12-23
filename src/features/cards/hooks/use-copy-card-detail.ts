import { useEffect, useState } from "react";
import { copySensitiveText } from "@/lib/clipboard";
import { useCardSecrets } from "./use-card-secrets";
import type { PaymentCard } from "@/features/cards/cards.types";
import { CARD_ERROR_MESSAGES } from "@/features/cards/cards.messages";
import { getCardDetailValue, type CardDetailField } from "@/features/cards/utils/card-format";

const COPIED_MESSAGE_MS = 2500;

type CopiedDetail = { cardId: string; field: CardDetailField };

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
      setCopyError(CARD_ERROR_MESSAGES.copyFailed);
    }
  };

  return { copyDetail, copied, copyError };
}
