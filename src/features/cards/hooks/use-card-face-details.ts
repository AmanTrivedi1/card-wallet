import type { PaymentCard } from "@/features/cards/cards.types";
import { formatExpiry } from "@/features/cards/cards.utils";
import { useCardSecrets } from "@/features/cards/hooks/use-card-secrets";

/**
 * The name and expiry printed on a card face, decrypted in memory for display.
 * The number and CVV are discarded straight away.
 */
export function useCardFaceDetails(card: PaymentCard) {
  const { revealSecrets } = useCardSecrets();
  try {
    const secrets = revealSecrets(card);
    return {
      nameOnCard: secrets.nameOnCard,
      expiry: formatExpiry(secrets.expiryMonth, secrets.expiryYear),
    };
  } catch {
    // Can't decrypt (e.g. the vault just locked): show the card without these details.
    return { nameOnCard: undefined, expiry: undefined };
  }
}
