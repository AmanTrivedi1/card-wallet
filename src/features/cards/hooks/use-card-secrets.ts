import type { CardSecrets, PaymentCard } from "@/features/cards/cards.types";
import { decryptCardSecrets } from "@/features/cards/services/cards.service";
import { useVault } from "@/features/vault/hooks/use-vault";

export function useCardSecrets() {
  const { getVaultKey } = useVault();

  return {
    revealSecrets: (card: PaymentCard): CardSecrets => decryptCardSecrets(getVaultKey(), card),
  };
}
