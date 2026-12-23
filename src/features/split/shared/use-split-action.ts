import { Alert } from "react-native";
import { useSplitUser } from "./use-split-user";
import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";

export function confirmLeave(hint: string, leave: () => void) {
  Alert.alert(messages.leaveTitle, hint, [
    { text: messages.stay, style: "cancel" },
    { text: messages.leave, style: "destructive", onPress: leave },
  ]);
}

// Keep invitation secrets out of the mutation cache and cancel on lock or account change.
export function useSplitAction(refetch?: () => Promise<unknown>) {
  const userId = useSplitUser()?.id;
  const client = useQueryClient();
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), [userId]);
  async function run<T>(action: (userId: string, signal: AbortSignal) => Promise<T>) {
    if (!userId || active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setFailed(false);
    try {
      const result = await action(userId, controller.signal);
      await refetch?.();
      if (controller.signal.aborted) return;
      void client.invalidateQueries({ queryKey: ["split", userId] });
      return result;
    } catch {
      if (!controller.signal.aborted) setFailed(true);
    } finally {
      active.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  return { run, failed, busy };
}
