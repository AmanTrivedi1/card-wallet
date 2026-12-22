import { skipToken, useQuery } from "@tanstack/react-query";
import { fetchSharedPurchases } from "@/features/split/purchases/services/purchases.service";
import { toCardPurchases } from "@/features/split/purchases/utils/card-purchases";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { useMerchantPreferences } from "@/features/statements/hooks/use-merchant-preferences";
import { useReadableStatements } from "@/features/statements/hooks/use-readable-statements";
import { useVault } from "@/features/vault/hooks/use-vault";

/** Purchases from the user's own statements, with the expense each one was shared as. */
export function useCardPurchases() {
  const user = useSplitUser();
  const { getVaultKey } = useVault();
  const { preferences } = useMerchantPreferences();
  const statements = useReadableStatements();
  const shared = useQuery({
    queryKey: ["split", user?.id, "shared-purchases"],
    staleTime: 0,
    queryFn: user ? ({ signal }) => fetchSharedPurchases(user.id, signal) : skipToken,
  });

  return {
    purchases:
      shared.data && statements.readable.length
        ? toCardPurchases(statements.readable, getVaultKey(), preferences, shared.data)
        : [],
    isLoading: statements.isLoading || shared.isPending,
    hasFailed: statements.hasFailed || (shared.isError && !shared.data),
    retry: () => {
      statements.retry();
      void shared.refetch();
    },
  };
}
