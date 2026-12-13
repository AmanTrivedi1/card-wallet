import { decryptCardSecrets } from "@/features/cards/cards.service";
import type { CardSecrets, PaymentCard } from "@/features/cards/cards.types";
import { useVault } from "@/features/vault/providers/vault-provider";

export function useCardSecrets() {
  const { getVaultKey } = useVault();

  return {
    revealSecrets: (card: PaymentCard): CardSecrets => decryptCardSecrets(getVaultKey(), card),
  };
}
