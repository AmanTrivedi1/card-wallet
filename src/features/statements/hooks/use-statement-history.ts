import { router } from "expo-router";
import { decryptStatementPayload } from "@/features/statements/services/statements.service";
import { toStatementHistoryItem } from "@/features/statements/utils/statement-history";
import { useVault } from "@/features/vault/hooks/use-vault";
import { useCardStatements } from "./use-statements";

export function useStatementHistory(cardId: string) {
  const { getVaultKey } = useVault();
  const { data, isLoading, isError, refetch } = useCardStatements(cardId);
  const items = (data ?? []).map((saved) =>
    toStatementHistoryItem(saved, (statement) => decryptStatementPayload(getVaultKey(), statement)),
  );

  return {
    items,
    isLoading,
    hasFailed: isError && !data,
    retry: () => void refetch(),
    openStatement: (statementId: string) =>
      router.navigate({ pathname: "/statements/[statementId]", params: { statementId } }),
  };
}

export type StatementHistoryState = ReturnType<typeof useStatementHistory>;
