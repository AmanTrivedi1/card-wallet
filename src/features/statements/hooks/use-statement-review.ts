import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/features/auth/hooks/use-auth";
import type { PaymentCard } from "@/features/cards/cards.types";
import { useCards } from "@/features/cards/hooks/use-cards";
import {
  saveStatementSettings,
  toStatementSettingsRow,
} from "@/features/statements/services/statement-settings.service";
import {
  findStatementConflict,
  insertStatement,
  isTransientSaveError,
  replaceStatement,
  toStatementRow,
  type SavedStatement,
} from "@/features/statements/services/statements.service";
import { SAVE_RETRY_DELAYS_MS } from "@/features/statements/statements.constants";
import type { ParsedStatement } from "@/features/statements/statements.types";
import { retrySave, SaveCancelledError } from "@/features/statements/utils/retry-save";
import { summarizeSpend } from "@/features/statements/utils/statement-spend";
import {
  canChooseStatementCard,
  matchStatementCards,
  statementWarnings,
} from "@/features/statements/utils/validate-statement";
import { useVault } from "@/features/vault/hooks/use-vault";
import { statementQueryKeys } from "./statement-query-keys";

export type StatementSaveError = "network" | "overlap" | "savedOnAnotherCard" | "stale" | "failed";

export type PasswordSaveStatus = "none" | "saving" | "saved" | "failed";

export type StatementSaveState =
  | { step: "review" }
  | { step: "saving" }
  | { step: "confirmReplace"; existing: SavedStatement }
  | { step: "saved"; outcome: "saved" | "replaced" | "alreadySaved" }
  | { step: "failed"; error: StatementSaveError };

type SaveOutcome =
  | { type: "saved"; outcome: "saved" | "replaced" | "alreadySaved" }
  | { type: "confirmReplace"; existing: SavedStatement }
  | { type: "error"; error: StatementSaveError };

type ReviewInput = {
  statement: ParsedStatement;
  fingerprint: string;
  preferredCardId: string | null;
  /** The password typed with "Remember in my vault" ticked, if any. */
  takeRememberedPassword: () => string | null;
};

export function useStatementReview({
  statement,
  fingerprint,
  preferredCardId,
  takeRememberedPassword,
}: ReviewInput) {
  const { user } = useAuth();
  const { getVaultKey } = useVault();
  const queryClient = useQueryClient();
  const { data: cards = [] } = useCards();
  const { candidates, selectedCardId: matchedCardId } = matchStatementCards({
    statement,
    cards,
    preferredCardId,
  });
  const [chosenCardId, setChosenCardId] = useState<string | null>(null);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [state, setState] = useState<StatementSaveState>({ step: "review" });
  const [passwordStatus, setPasswordStatus] = useState<PasswordSaveStatus>("none");
  const pendingPasswordRef = useRef<string | null>(null);
  const isActiveRef = useRef(true);
  const isSavingRef = useRef(false);
  const timersRef = useRef(new Set<ReturnType<typeof setTimeout>>());

  useEffect(() => {
    isActiveRef.current = true;
    const timers = timersRef.current;
    return () => {
      isActiveRef.current = false;
      pendingPasswordRef.current = null;
      timers.forEach(clearTimeout);
      timers.clear();
    };
  }, []);

  const selectedCardId = candidates.some((card) => card.id === chosenCardId)
    ? chosenCardId
    : matchedCardId;
  const card = candidates.find((candidate) => candidate.id === selectedCardId) ?? null;
  const canChooseCard = canChooseStatementCard(candidates, card);
  const preferredCard = cards.find((candidate) => candidate.id === preferredCardId) ?? null;
  const spend = summarizeSpend(statement.transactions);
  const warnings = statementWarnings({ statement, spend, card, preferredCard });

  const wait = (ms: number) =>
    new Promise<void>((resolve) => {
      const timer = setTimeout(() => {
        timersRef.current.delete(timer);
        resolve();
      }, ms);
      timersRef.current.add(timer);
    });

  const requireOwner = () => {
    if (!user) {
      throw new Error("No signed-in user.");
    }
    return { userId: user.id, vaultKey: getVaultKey() };
  };

  const saveOnce = async (
    cardId: string,
    replace: SavedStatement | null,
    isAfterClash = false,
  ): Promise<SaveOutcome> => {
    const { userId, vaultKey } = requireOwner();
    const row = toStatementRow({ statement, cardId, fingerprint }, vaultKey, userId);

    if (replace) {
      const replaced = await replaceStatement(replace, row);
      return replaced === "stale"
        ? { type: "error", error: "stale" }
        : { type: "saved", outcome: "replaced" };
    }

    const conflict = await findStatementConflict(userId, {
      cardId,
      periodStart: statement.periodStart,
      periodEnd: statement.periodEnd,
      fingerprint,
    });
    switch (conflict.kind) {
      case "sameFile":
        return conflict.existing.cardId === cardId
          ? { type: "saved", outcome: "alreadySaved" }
          : { type: "error", error: "savedOnAnotherCard" };
      case "samePeriod":
        return { type: "confirmReplace", existing: conflict.existing };
      case "overlap":
        return { type: "error", error: "overlap" };
      case "none": {
        const inserted = await insertStatement(row);
        if (inserted !== "duplicate") {
          return { type: "saved", outcome: "saved" };
        }
        return isAfterClash ? { type: "error", error: "failed" } : saveOnce(cardId, null, true);
      }
    }
  };

  const rememberPassword = async (cardId: string) => {
    const password = pendingPasswordRef.current;
    if (!password || !isActiveRef.current) {
      return;
    }
    setPasswordStatus("saving");
    try {
      const { userId, vaultKey } = requireOwner();
      await saveStatementSettings(toStatementSettingsRow(vaultKey, userId, cardId, password));
      pendingPasswordRef.current = null;
      await queryClient.invalidateQueries({
        queryKey: statementQueryKeys.savedPassword(userId, cardId),
      });
      if (isActiveRef.current) {
        setPasswordStatus("saved");
      }
    } catch {
      if (isActiveRef.current) {
        setPasswordStatus("failed");
      }
    }
  };

  const run = async (replace: SavedStatement | null) => {
    if (!selectedCardId || isSavingRef.current) {
      return;
    }
    const cardId = selectedCardId;
    isSavingRef.current = true;
    setState({ step: "saving" });

    try {
      const outcome = await retrySave(() => saveOnce(cardId, replace), {
        delaysMs: SAVE_RETRY_DELAYS_MS,
        isRetryable: isTransientSaveError,
        wait,
        isCancelled: () => !isActiveRef.current,
      });
      if (!isActiveRef.current) {
        return;
      }

      if (outcome.type === "saved") {
        setState({ step: "saved", outcome: outcome.outcome });
        if (user) {
          void queryClient.invalidateQueries({ queryKey: statementQueryKeys.statements(user.id) });
        }
        pendingPasswordRef.current = takeRememberedPassword();
        void rememberPassword(cardId);
      } else {
        setState(
          outcome.type === "confirmReplace"
            ? { step: "confirmReplace", existing: outcome.existing }
            : { step: "failed", error: outcome.error },
        );
      }
    } catch (error) {
      if (isActiveRef.current && !(error instanceof SaveCancelledError)) {
        setState({ step: "failed", error: isTransientSaveError(error) ? "network" : "failed" });
      }
    } finally {
      isSavingRef.current = false;
    }
  };

  return {
    state,
    card,
    candidates,
    canChooseCard,
    spend,
    warnings,
    passwordStatus,
    isPickerOpen,
    openPicker: () => setIsPickerOpen(true),
    closePicker: () => setIsPickerOpen(false),
    selectCard: (nextCard: PaymentCard) => {
      setChosenCardId(nextCard.id);
      setIsPickerOpen(false);
    },
    save: () => void run(null),
    confirmReplacement: () => {
      if (state.step === "confirmReplace") {
        void run(state.existing);
      }
    },
    cancelReplacement: () => setState({ step: "review" }),
    backToReview: () => setState({ step: "review" }),
    retryPassword: () => {
      if (card) {
        void rememberPassword(card.id);
      }
    },
  };
}

export type StatementReviewState = ReturnType<typeof useStatementReview>;
