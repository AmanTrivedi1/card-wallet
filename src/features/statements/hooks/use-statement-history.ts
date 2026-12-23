import { router } from "expo-router";
import { useCardStatements } from "./use-statements";
import { useVault } from "@/features/vault/hooks/use-vault";
import { toStatementHistoryItem } from "@/features/statements/utils/statement-history";
import { decryptStatementPayload } from "@/features/statements/services/statements.service";

export function useStatementHistory(cardId: string) {
  const { getVaultKey } = useVault();
  const { data, isLoading, isLoadingError, isRefetchError, isFetching, refetch } =
    useCardStatements(cardId);
  const items = (data ?? []).map((saved) =>
    toStatementHistoryItem(saved, (statement) => decryptStatementPayload(getVaultKey(), statement)),
  );

  return {
    items,
    isLoading,
    hasFailed: isLoadingError,
    isRefetchError,
    isRetrying: isFetching,
    retry: () => void refetch(),
    openStatement: (statementId: string) =>
      router.navigate({ pathname: "/statements/[statementId]", params: { statementId } }),
  };
}
