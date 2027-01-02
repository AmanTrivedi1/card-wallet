import { toast } from "@/lib/toast";
import { randomUUID } from "expo-crypto";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useAdminSummary } from "./use-admin";
import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { router, usePreventRemove } from "expo-router";
import { useUnlockedUserId } from "@/features/vault/hooks/use-unlocked-user-id";
import { ADMIN_MESSAGES, SEND_REJECTIONS } from "@/features/admin/admin.messages";
import { useLeaveConfirmation } from "@/features/split/shared/use-leave-confirmation";
import { sendMessage, type AdminMessage } from "@/features/admin/services/admin.service";
import {
  messageFormSchema,
  type Audience,
  type MessageFormValues,
} from "@/features/admin/admin.schemas";

export function useMessageForm(personId: string | null) {
  const userId = useUnlockedUserId();
  const { data: summary } = useAdminSummary();
  const [audience, setAudience] = useState<Audience>(personId ? "onePerson" : "everyone");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [error, setError] = useState<string>();
  const attempt = useRef<{ requestId: string; message: AdminMessage } | null>(null);
  const { isLeaving, askToLeave, leaveSheet } = useLeaveConfirmation();
  const { control, handleSubmit } = useForm<MessageFormValues>({
    resolver: zodResolver(messageFormSchema),
    defaultValues: { title: "", body: "" },
  });

  const send = useMutation({
    mutationFn: async (message: AdminMessage) => {
      if (!userId) throw new Error("The vault is locked.");
      const pending = (attempt.current ??= { requestId: randomUUID(), message });
      return sendMessage(userId, pending.requestId, pending.message);
    },
  });
  const isLocked = send.isPending || send.isError;

  const allowLeaving = usePreventRemove(!isLeaving && isLocked, (leaving) => {
    if (!send.isPending) askToLeave(leaving);
  });

  const submit = async (values: MessageFormValues) => {
    setError(undefined);
    const result = await send.mutateAsync({ ...values, audience, personId }).catch(() => null);
    setIsConfirmOpen(false);
    if (!result) return;
    attempt.current = null;
    if (!result.ok) return setError(SEND_REJECTIONS[result.error]);
    allowLeaving();
    router.back();
    toast.add({ title: ADMIN_MESSAGES.sent(result.reached) });
  };
  const confirm = () => handleSubmit(submit)();

  return {
    control,
    summary,
    audience,
    setAudience,
    reached:
      audience === "onePerson"
        ? 1
        : audience === "everyone"
          ? summary?.notificationsOn
          : summary?.oldVersionsReached,
    review: () => (send.isError ? confirm() : handleSubmit(() => setIsConfirmOpen(true))()),
    isConfirmOpen,
    closeConfirm: () => setIsConfirmOpen(false),
    confirm,
    isSending: send.isPending,
    isUncertain: send.isError,
    isLocked,
    error: send.isError ? ADMIN_MESSAGES.unconfirmed : error,
    leaveSheet,
  };
}
