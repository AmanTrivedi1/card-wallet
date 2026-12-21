import { useQueryClient } from "@tanstack/react-query";
import { randomUUID } from "expo-crypto";
import { useEffect, useRef, useState } from "react";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import { saveExpense, type Entry } from "@/features/split/expenses/services/expenses.service";
import { useSplitUser } from "@/features/split/shared/use-split-user";

export function useSaveExpense() {
  const userId = useSplitUser()?.id;
  const client = useQueryClient();
  const active = useRef<AbortController | null>(null);
  const attempt = useRef<{ id: string; entry: Entry } | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  useEffect(
    () => () => {
      active.current?.abort();
      attempt.current = null;
    },
    [userId],
  );
  async function save(entry: Entry) {
    if (!userId || active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setSaving(true);
    setError("");
    try {
      // An uncertain network result must retry the original payload and revision.
      if (!attempt.current) attempt.current = { id: randomUUID(), entry };
      const result = await saveExpense(
        userId,
        attempt.current.id,
        attempt.current.entry,
        controller.signal,
      );
      if (controller.signal.aborted) return;
      if (result.error) {
        if (result.error !== "saveError") attempt.current = null;
        setError(messages[result.error]);
        return;
      }
      void client.invalidateQueries({ queryKey: ["split", userId] });
      return result.id;
    } catch {
      if (!controller.signal.aborted) setError(messages.saveError);
    } finally {
      active.current = null;
      if (!controller.signal.aborted) setSaving(false);
    }
  }
  return {
    save,
    saving,
    error,
    uncertain: error === messages.saveError,
    clearError: () => setError(""),
  };
}
