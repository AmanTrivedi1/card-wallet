import { randomUUID } from "expo-crypto";
import { useRef, useState } from "react";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import type {
  ExpenseRejection,
  SaveResult,
} from "@/features/split/expenses/services/expenses.service";
import { useSplitAction } from "@/features/split/shared/use-split-action";

type Send<T> = (
  userId: string,
  requestId: string,
  entry: T,
  signal: AbortSignal,
) => Promise<SaveResult>;

export function useSaveEntry<T>(send: Send<T>, refetch?: () => Promise<unknown>) {
  const { run, busy: saving, failed: uncertain } = useSplitAction(refetch);
  const attempt = useRef<{ requestId: string; entry: T } | null>(null);
  const [rejection, setRejection] = useState<ExpenseRejection | null>(null);

  async function save(entry: T) {
    setRejection(null);
    const pending = (attempt.current ??= { requestId: randomUUID(), entry });
    const result = await run((userId, signal) =>
      send(userId, pending.requestId, pending.entry, signal),
    );
    if (!result) return;
    attempt.current = null;
    if (result.ok) return result.id;
    setRejection(result.error);
  }

  return {
    save,
    saving,
    uncertain,
    rejection,
    error: uncertain ? messages.saveError : rejection ? messages.rejections[rejection] : "",
    clearRejection: () => setRejection(null),
  };
}
