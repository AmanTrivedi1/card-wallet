import { useAuth } from "@/features/auth/hooks/use-auth";
import { useVault } from "@/features/vault/hooks/use-vault";
import { statementQueryKeys } from "./statement-query-keys";
import type { AppCategory } from "@/features/statements/statements.types";
import { skipToken, useQuery, useQueryClient } from "@tanstack/react-query";
import { useUnlockedUserId } from "@/features/vault/hooks/use-unlocked-user-id";
import type { MerchantPreferences } from "@/features/statements/utils/categories";
import {
  decryptMerchantPreferences,
  fetchMerchantPreferences,
  toMerchantPreferencesRow,
  writeMerchantPreferences,
  type SavedMerchantPreferences,
} from "@/features/statements/services/merchant-preferences.service";

const NO_PREFERENCES: MerchantPreferences = {};

function readPreferences(vaultKey: Uint8Array, saved: SavedMerchantPreferences | null | undefined) {
  if (!saved) {
    return NO_PREFERENCES;
  }
  try {
    return decryptMerchantPreferences(vaultKey, saved);
  } catch {
    return NO_PREFERENCES;
  }
}

export function useMerchantPreferences() {
  const { getVaultKey } = useVault();
  const userId = useUnlockedUserId();
  const { data } = useQuery({
    queryKey: statementQueryKeys.merchantPreferences(userId),
    queryFn: userId ? () => fetchMerchantPreferences(userId) : skipToken,
  });

  return { preferences: userId ? readPreferences(getVaultKey(), data) : NO_PREFERENCES };
}

export function useSetMerchantCategory() {
  const { user } = useAuth();
  const { getVaultKey } = useVault();
  const queryClient = useQueryClient();

  return async (merchant: string, category: AppCategory | null) => {
    if (!user || !merchant) {
      throw new Error("A signed-in user and a merchant are required.");
    }
    const userId = user.id;
    const vaultKey = getVaultKey();
    const queryKey = statementQueryKeys.merchantPreferences(userId);

    for (let attempt = 0; attempt < 2; attempt++) {
      const saved = await queryClient.fetchQuery({
        queryKey,
        queryFn: () => fetchMerchantPreferences(userId),
        staleTime: 0,
      });
      // Stop when the saved list cannot be read. Saving would replace all of it.
      const current = saved ? decryptMerchantPreferences(vaultKey, saved) : NO_PREFERENCES;
      const { [merchant]: _previous, ...others } = current;
      const next = category ? { ...others, [merchant]: category } : others;
      const result = await writeMerchantPreferences(
        toMerchantPreferencesRow(vaultKey, userId, next),
        saved,
      );
      if (result.ok) {
        await queryClient.invalidateQueries({ queryKey });
        return;
      }
    }
    throw new Error("Merchant preferences changed while saving.");
  };
}
