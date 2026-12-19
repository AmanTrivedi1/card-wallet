import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  replaceStatement,
  toStatementPayloadUpdate,
  type SavedStatement,
  type StatementPayload,
} from "@/features/statements/services/statements.service";
import { CATEGORY_MESSAGES } from "@/features/statements/statements.messages";
import type { AppCategory, StatementTransaction } from "@/features/statements/statements.types";
import {
  merchantKey,
  resolveCategory,
  withCategoryOverride,
} from "@/features/statements/utils/categories";
import { useVault } from "@/features/vault/hooks/use-vault";
import { statementQueryKeys } from "./statement-query-keys";
import { useMerchantPreferences, useSetMerchantCategory } from "./use-merchant-preferences";

export type CategoryChoice = {
  category: AppCategory;
  shouldRemember: boolean;
};

/**
 * Category corrections on a saved statement. A one-off choice is stored on the
 * row inside the encrypted statement; a remembered choice is stored for the
 * merchant and clears the row's own correction so the merchant choice applies.
 */
export function useCategoryOverride(saved: SavedStatement, payload: StatementPayload) {
  const { user } = useAuth();
  const { getVaultKey } = useVault();
  const queryClient = useQueryClient();
  const { preferences } = useMerchantPreferences();
  const setMerchantCategory = useSetMerchantCategory();
  const [editing, setEditing] = useState<StatementTransaction | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string>();

  const merchant = editing ? merchantKey(editing.description) : "";

  const writeRow = async (transactionId: string, category: AppCategory | null) => {
    if (!user) {
      throw new Error("No signed-in user.");
    }
    const update = toStatementPayloadUpdate(getVaultKey(), user.id, {
      ...payload,
      transactions: withCategoryOverride(payload.transactions, transactionId, category),
    });
    const result = await replaceStatement(saved, update);
    await queryClient.invalidateQueries({ queryKey: statementQueryKeys.statements(user.id) });
    if (result === "stale") {
      throw new Error("The statement changed while saving.");
    }
  };

  const run = async (task: () => Promise<void>) => {
    setIsSaving(true);
    setError(undefined);
    try {
      await task();
      setEditing(null);
    } catch {
      setError(CATEGORY_MESSAGES.saveFailed);
    } finally {
      setIsSaving(false);
    }
  };

  const save = ({ category, shouldRemember }: CategoryChoice) => {
    const transaction = editing;
    if (!transaction) {
      return;
    }
    void run(async () => {
      if (!shouldRemember) {
        await writeRow(transaction.id, category);
        return;
      }
      await setMerchantCategory(merchant, category);
      if (transaction.categoryOverride) {
        await writeRow(transaction.id, null);
      }
    });
  };

  return {
    editing,
    merchant,
    currentCategory: editing ? resolveCategory(editing, preferences) : null,
    hasMerchantRule: Boolean(merchant && preferences[merchant]),
    isSaving,
    error,
    open: (transaction: StatementTransaction) => {
      setError(undefined);
      setEditing(transaction);
    },
    close: () => setEditing(null),
    save,
    forgetMerchantRule: () => void run(() => setMerchantCategory(merchant, null)),
    categoryOf: (transaction: StatementTransaction) => resolveCategory(transaction, preferences),
  };
}

export type CategoryOverrideState = ReturnType<typeof useCategoryOverride>;
