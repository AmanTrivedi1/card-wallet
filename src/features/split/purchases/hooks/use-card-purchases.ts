import { skipToken, useQuery } from "@tanstack/react-query";
import { useVault } from "@/features/vault/hooks/use-vault";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { toCardPurchases } from "@/features/split/purchases/utils/card-purchases";
import { useReadableStatements } from "@/features/statements/hooks/use-readable-statements";
import { fetchSharedPurchases } from "@/features/split/purchases/services/purchases.service";
import { useMerchantPreferences } from "@/features/statements/hooks/use-merchant-preferences";

export function useSharedPurchases() {
  const user = useSplitUser();
  return useQuery({
    queryKey: ["split", user?.id, "shared-purchases"],
    queryFn: user ? ({ signal }) => fetchSharedPurchases(user.id, signal) : skipToken,
  });
}

export function useCardPurchases() {
  const { getVaultKey } = useVault();
  const { preferences } = useMerchantPreferences();
  const statements = useReadableStatements();
  const shared = useSharedPurchases();

  return {
    purchases:
      shared.data && statements.readable.length
        ? toCardPurchases(statements.readable, getVaultKey(), preferences, shared.data)
        : [],
    isLoading: statements.isLoading || shared.isPending,
    hasFailed: statements.hasFailed || shared.isLoadingError,
    isRefetchError: statements.isRefetchError || shared.isRefetchError,
    isRetrying: statements.isRetrying || shared.isFetching,
    retry: () => {
      statements.retry();
      void shared.refetch();
    },
  };
}
