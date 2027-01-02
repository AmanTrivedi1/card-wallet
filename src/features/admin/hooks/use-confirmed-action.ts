import { randomUUID } from "expo-crypto";
import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ActionResult } from "@/features/admin/services/admin.service";
import { useUnlockedUserId } from "@/features/vault/hooks/use-unlocked-user-id";
import { ACTION_REJECTIONS, ADMIN_MESSAGES } from "@/features/admin/admin.messages";

type ConfirmedActionOptions<T> = {
  first: T;
  run: (userId: string, requestId: string, action: T) => Promise<ActionResult>;
  onDone: (action: T) => void;
};

export function useConfirmedAction<T extends string>({
  first,
  run,
  onDone,
}: ConfirmedActionOptions<T>) {
  const userId = useUnlockedUserId();
  const queryClient = useQueryClient();
  const [action, setAction] = useState<T>(first);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string>();
  const requestId = useRef("");

  const request = useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error("The vault is locked.");
      return run(userId, requestId.current, action);
    },
  });

  const confirm = async () => {
    setError(undefined);
    const result = await request.mutateAsync().catch(() => null);
    if (!result) return setError(ADMIN_MESSAGES.actionUnconfirmed);
    if (!result.ok) return setError(ACTION_REJECTIONS[result.error]);
    setIsOpen(false);
    onDone(action);
    await queryClient.invalidateQueries({ queryKey: ["admin", userId] });
  };

  return {
    action,
    isOpen,
    ask: (next: T) => {
      requestId.current = randomUUID();
      setAction(next);
      setError(undefined);
      setIsOpen(true);
    },
    close: () => {
      if (!request.isPending) setIsOpen(false);
    },
    confirm: () => void confirm(),
    isConfirming: request.isPending,
    error,
  };
}
