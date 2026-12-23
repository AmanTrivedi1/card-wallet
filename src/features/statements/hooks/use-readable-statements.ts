import { useAllStatements } from "./use-statements";
import { useCards } from "@/features/cards/hooks/use-cards";
import { useVault } from "@/features/vault/hooks/use-vault";
import { readStatementPayload } from "@/features/statements/utils/statement-history";
import {
  decryptStatementPayload,
  type SavedStatement,
  type StatementPayload,
} from "@/features/statements/services/statements.service";

export type ReadableStatement = { saved: SavedStatement; payload: StatementPayload };

export function useReadableStatements() {
  const { getVaultKey } = useVault();
  const { data, isLoading, isLoadingError, isRefetchError, refetch } = useAllStatements();
  const { data: cards } = useCards();
  // Deleting a card deletes its statements too. Skip any that are still cached.
  const statements = (data ?? []).filter(
    ({ cardId }) => !cards || cards.some((card) => card.id === cardId),
  );
  const readable: ReadableStatement[] = [];
  for (const saved of statements) {
    const payload = readStatementPayload(saved, (item) =>
      decryptStatementPayload(getVaultKey(), item),
    );
    if (payload) readable.push({ saved, payload });
  }

  return {
    statements,
    readable,
    unreadableCount: statements.length - readable.length,
    isLoading,
    hasFailed: isLoadingError,
    isRefetchError,
    retry: () => void refetch(),
  };
}
