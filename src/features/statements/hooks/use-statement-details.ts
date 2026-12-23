import { useState } from "react";
import { router } from "expo-router";
import { useCards } from "@/features/cards/hooks/use-cards";
import { useVault } from "@/features/vault/hooks/use-vault";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";
import { useDeleteStatement, useStatement } from "./use-statements";
import { purchaseSources } from "@/features/statements/utils/purchase-source";
import { readStatementPayload } from "@/features/statements/utils/statement-history";
import { STATEMENT_DETAILS_MESSAGES } from "@/features/statements/statements.messages";
import { summarizeSpend, type StatementSpend } from "@/features/statements/utils/statement-spend";
import {
  decryptStatementPayload,
  type SavedStatement,
  type StatementPayload,
} from "@/features/statements/services/statements.service";

export type StatementDetailsStatus = "loading" | "error" | "missing" | "unreadable";

export type StatementDetailsContent =
  | { status: StatementDetailsStatus }
  | { status: "ready"; saved: SavedStatement; payload: StatementPayload; spend: StatementSpend };

const leaveScreen = () => (router.canGoBack() ? router.back() : router.replace("/home"));

export function useStatementDetails(statementId: string) {
  useSensitiveScreen();
  const { getVaultKey } = useVault();
  const { data: saved, isLoading, isError, refetch } = useStatement(statementId);
  const { data: cards } = useCards();
  const deletion = useDeleteStatement();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string>();

  const payload = saved
    ? readStatementPayload(saved, (statement) => decryptStatementPayload(getVaultKey(), statement))
    : null;
  const content: StatementDetailsContent =
    saved && payload
      ? { status: "ready", saved, payload, spend: summarizeSpend(payload.transactions) }
      : {
          status: isLoading ? "loading" : isError ? "error" : saved ? "unreadable" : "missing",
        };

  const removeStatement = async () => {
    setDeleteError(undefined);
    try {
      await deletion.remove(statementId);
      setIsDeleteOpen(false);
      leaveScreen();
    } catch {
      setIsDeleteOpen(false);
      setDeleteError(STATEMENT_DETAILS_MESSAGES.deleteFailed);
    }
  };

  const splitPurchase = (statement: StatementPayload, transactionId: string) => {
    const source = purchaseSources(getVaultKey(), statement).get(transactionId);
    if (source) router.navigate({ pathname: "/split/purchases/[source]", params: { source } });
  };

  return {
    retry: () => void refetch(),
    content,
    card: cards?.find((card) => card.id === saved?.cardId) ?? null,
    splitPurchase,
    deleteError,
    isDeleteOpen,
    isDeleting: deletion.isPending,
    openDelete: () => setIsDeleteOpen(true),
    closeDelete: () => setIsDeleteOpen(false),
    removeStatement: () => void removeStatement(),
  };
}

export type StatementDetailsState = ReturnType<typeof useStatementDetails>;
