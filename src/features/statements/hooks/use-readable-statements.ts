import { toIsoDate } from "@/utils/date";
import { useCards } from "@/features/cards/hooks/use-cards";
import { useVault } from "@/features/vault/hooks/use-vault";
import { useAllStatements, useStatementsDueFrom } from "./use-statements";
import {
  DUE_DATE_DRIFT_DAYS,
  findStatementForBill,
  readStatementPayload,
} from "@/features/statements/utils/statement-history";
import {
  decryptStatementPayload,
  type SavedStatement,
  type StatementPayload,
} from "@/features/statements/services/statements.service";

export type ReadableStatement = { saved: SavedStatement; payload: StatementPayload };

// Every render and screen shares one decryption per statement. Clearing the query cache frees it.
const opened = new WeakMap<SavedStatement, StatementPayload>();

function openStatement(vaultKey: Uint8Array, saved: SavedStatement) {
  const payload =
    opened.get(saved) ??
    readStatementPayload(saved, (item) => decryptStatementPayload(vaultKey, item));
  if (payload) opened.set(saved, payload);
  return payload;
}

/** Finds what a card bill asks for. Loads and opens only the statements that are due. */
export function useTotalDue(today: Date) {
  const { getVaultKey } = useVault();
  const from = new Date(today);
  from.setDate(from.getDate() - DUE_DATE_DRIFT_DAYS);
  const { data = [] } = useStatementsDueFrom(toIsoDate(from));

  return (cardId: string, dueDate: Date): number | null => {
    const saved = findStatementForBill(data, cardId, dueDate);
    return (saved && openStatement(getVaultKey(), saved)?.totalDuePaise) ?? null;
  };
}

export function useReadableStatements() {
  const { getVaultKey } = useVault();
  const { data, isLoading, isLoadingError, isRefetchError, isFetching, refetch } =
    useAllStatements();
  const { data: cards } = useCards();
  // Deleting a card deletes its statements too. Skip any that are still cached.
  const statements = (data ?? []).filter(
    ({ cardId }) => !cards || cards.some((card) => card.id === cardId),
  );
  const readable: ReadableStatement[] = [];
  for (const saved of statements) {
    const payload = openStatement(getVaultKey(), saved);
    if (payload) readable.push({ saved, payload });
  }

  return {
    statements,
    readable,
    unreadableCount: statements.length - readable.length,
    isLoading,
    hasFailed: isLoadingError,
    isRefetchError,
    isRetrying: isFetching,
    retry: () => void refetch(),
  };
}
