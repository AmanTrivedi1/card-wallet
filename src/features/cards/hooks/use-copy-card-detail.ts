import { useEffect, useState } from "react";
import { copySensitiveText } from "@/lib/clipboard";
import { useCardSecrets } from "./use-card-secrets";
import type { PaymentCard } from "@/features/cards/cards.types";
import { CARD_ERROR_MESSAGES } from "@/features/cards/cards.messages";
import { getCardDetailValue, type CardDetailField } from "@/features/cards/utils/card-format";

const COPIED_MESSAGE_MS = 2500;

export function useCopyCardDetail() {
  const { revealSecrets } = useCardSecrets();
  const [copiedField, setCopiedField] = useState<CardDetailField | null>(null);
  const [copyError, setCopyError] = useState<string>();

  useEffect(() => {
    if (!copiedField) {
      return;
    }
    const timeout = setTimeout(() => setCopiedField(null), COPIED_MESSAGE_MS);
    return () => clearTimeout(timeout);
  }, [copiedField]);

  const copyDetail = async (card: PaymentCard, field: CardDetailField) => {
    setCopyError(undefined);
    try {
      await copySensitiveText(getCardDetailValue(revealSecrets(card), field));
      setCopiedField(field);
    } catch {
      setCopyError(CARD_ERROR_MESSAGES.copyFailed);
    }
  };

  return { copyDetail, copiedField, copyError };
}
