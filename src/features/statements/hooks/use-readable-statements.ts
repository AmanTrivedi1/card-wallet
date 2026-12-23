import { useCards } from "@/features/cards/hooks/use-cards";
import {
  decryptStatementPayload,
  type SavedStatement,
  type StatementPayload,
} from "@/features/statements/services/statements.service";
import { readStatementPayload } from "@/features/statements/utils/statement-history";
import { useVault } from "@/features/vault/hooks/use-vault";
import { useAllStatements } from "./use-statements";

export type ReadableStatement = { saved: SavedStatement; payload: StatementPayload };

/** Every saved statement, decrypted on the device. Counts the ones that cannot be opened. */
export function useReadableStatements() {
  const { getVaultKey } = useVault();
  const { data, isLoading, isError, refetch } = useAllStatements();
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
    hasFailed: isError && !data,
    retry: () => void refetch(),
  };
}
