import { toast } from "@/lib/toast";
import { router } from "expo-router";
import { randomUUID } from "expo-crypto";
import { useRef, useState } from "react";
import type { AdminPerson } from "@/features/admin/admin.schemas";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useUnlockedUserId } from "@/features/vault/hooks/use-unlocked-user-id";
import { managePerson, type PersonAction } from "@/features/admin/services/admin.service";
import {
  ACTION_MESSAGES,
  ACTION_REJECTIONS,
  ADMIN_MESSAGES,
} from "@/features/admin/admin.messages";

const normalize = (name: string) => name.trim().toLowerCase();

export function usePersonActions({ id, name }: Pick<AdminPerson, "id" | "name">) {
  const userId = useUnlockedUserId();
  const queryClient = useQueryClient();
  const [action, setAction] = useState<PersonAction>("blocked");
  const [isOpen, setIsOpen] = useState(false);
  const [typedName, setTypedName] = useState("");
  const [error, setError] = useState<string>();
  const requestId = useRef("");

  const manage = useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error("The vault is locked.");
      return managePerson(userId, requestId.current, id, action);
    },
  });

  const confirm = async () => {
    setError(undefined);
    const result = await manage.mutateAsync().catch(() => null);
    if (!result) return setError(ADMIN_MESSAGES.actionUnconfirmed);
    if (!result.ok) return setError(ACTION_REJECTIONS[result.error]);
    setIsOpen(false);
    if (action === "deleted") router.back();
    toast.add({ title: ACTION_MESSAGES[action].done(name) });
    await queryClient.invalidateQueries({ queryKey: ["admin", userId] });
  };

  return {
    action,
    isOpen,
    ask: (next: PersonAction) => {
      requestId.current = randomUUID();
      setAction(next);
      setTypedName("");
      setError(undefined);
      setIsOpen(true);
    },
    close: () => {
      if (!manage.isPending) setIsOpen(false);
    },
    typedName,
    setTypedName,
    canConfirm: action !== "deleted" || normalize(typedName) === normalize(name),
    confirm: () => void confirm(),
    isConfirming: manage.isPending,
    error,
  };
}
