import { decryptCardSecrets } from "@/features/cards/cards.service";
import type { CardSecrets, PaymentCard } from "@/features/cards/cards.types";
import { useVault } from "@/features/vault/providers/vault-provider";

/**
 * Decrypts a card's number, CVV, expiry and name on demand (reveal, copy, edit).
 * Keep the result in component state only as long as it's shown.
 */
export function useCardSecrets() {
  const { getVaultKey } = useVault();

  return {
    revealSecrets: (card: PaymentCard): CardSecrets => decryptCardSecrets(getVaultKey(), card),
  };
}
