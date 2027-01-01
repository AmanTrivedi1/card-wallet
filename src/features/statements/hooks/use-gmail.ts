import { toast } from "@/lib/toast";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { statementQueryKeys } from "./statement-query-keys";
import { ensureNotificationPermission } from "@/lib/notifications";
import { GMAIL_MESSAGES } from "@/features/statements/statements.messages";
import { readGmailConnection, type FoundEmail } from "@/lib/gmail-connection";
import { useUnlockedUserId } from "@/features/vault/hooks/use-unlocked-user-id";
import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  startDailyCheck,
  stopDailyCheck,
} from "@/features/statements/services/gmail-daily-check.service";
import {
  checkGmail,
  connectGmail,
  disconnectGmail,
  finishFoundEmail,
  restoreFoundEmail,
} from "@/features/statements/services/gmail-account.service";

function useRefreshGmail() {
  const userId = useUnlockedUserId();
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: statementQueryKeys.gmail(userId) });
}

export function useGmailConnection() {
  const userId = useUnlockedUserId();
  const { data: connection, isPending } = useQuery({
    queryKey: statementQueryKeys.gmail(userId),
    queryFn: userId ? () => readGmailConnection(userId) : skipToken,
  });

  return {
    connection: connection ?? null,
    isLoading: isPending,
    open: () => router.navigate("/statements/email"),
  };
}

export function useGmailCheck() {
  const userId = useUnlockedUserId();
  const refresh = useRefreshGmail();
  const { connection, isLoading } = useGmailConnection();
  const isConnected = connection !== null;

  useQuery({
    queryKey: statementQueryKeys.gmailCheck(userId),
    queryFn: userId && isConnected ? () => checkGmail(userId).finally(refresh) : skipToken,
  });

  useEffect(() => {
    if (isLoading) return;
    void (isConnected ? startDailyCheck() : stopDailyCheck()).catch(() => undefined);
  }, [isConnected, isLoading]);
}

export function useFinishFoundEmail() {
  const userId = useUnlockedUserId();
  const refresh = useRefreshGmail();
  const { mutate } = useMutation({
    mutationFn: async (emailId: string) => {
      if (userId) await finishFoundEmail(userId, emailId);
    },
    onSuccess: refresh,
  });
  return mutate;
}

export function useFoundStatements() {
  const userId = useUnlockedUserId();
  const refresh = useRefreshGmail();
  const { connection } = useGmailConnection();
  const finish = useFinishFoundEmail();
  const restore = useMutation({
    mutationFn: async (email: FoundEmail) => {
      if (userId) await restoreFoundEmail(userId, email);
    },
    onSuccess: refresh,
  });

  return {
    found: connection?.found ?? [],
    add: (email: FoundEmail) =>
      router.navigate({ pathname: "/statements/import", params: { emailId: email.id } }),
    hide: (email: FoundEmail) => {
      finish(email.id);
      toast.add({
        title: GMAIL_MESSAGES.hidden,
        action: { label: GMAIL_MESSAGES.undo, onPress: () => restore.mutate(email) },
      });
    },
  };
}

export function useEmailStatements() {
  const userId = useUnlockedUserId();
  const refresh = useRefreshGmail();
  const queryClient = useQueryClient();
  const { connection, isLoading } = useGmailConnection();
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const closeAccount = () => setIsAccountOpen(false);

  const connect = useMutation({
    mutationFn: async () => (userId ? connectGmail(userId) : false),
    onSuccess: async (isConnected) => {
      if (!isConnected) return;
      await refresh();
      void queryClient.invalidateQueries({ queryKey: statementQueryKeys.gmailCheck(userId) });
      toast.add({ title: GMAIL_MESSAGES.connected });
      await ensureNotificationPermission();
    },
  });
  const check = useMutation({
    mutationFn: async () => (userId ? checkGmail(userId) : 0),
    onSuccess: (count) => void toast.add({ title: GMAIL_MESSAGES.found(count) }),
    onSettled: refresh,
  });
  const disconnect = useMutation({
    mutationFn: async () => {
      if (connection) await disconnectGmail(connection);
    },
    onSuccess: async () => {
      closeAccount();
      toast.add({ title: GMAIL_MESSAGES.disconnected });
      await refresh();
    },
  });

  const problem = connect.isError
    ? GMAIL_MESSAGES.connectFailed
    : connection?.hasAccessEnded
      ? `${GMAIL_MESSAGES.reconnectTitle}. ${GMAIL_MESSAGES.reconnectBody}.`
      : check.isError
        ? GMAIL_MESSAGES.checkFailed
        : null;

  return {
    connection,
    isLoading,
    problem,
    accountStatus: check.isPending
      ? GMAIL_MESSAGES.checking
      : (connection?.email ?? GMAIL_MESSAGES.accountHint),
    connect: () => connect.mutate(),
    isConnecting: connect.isPending,
    check: () => {
      closeAccount();
      check.mutate();
    },
    disconnect: () => disconnect.mutate(),
    isDisconnecting: disconnect.isPending,
    choosePdf: () => router.navigate("/statements/import"),
    isAccountOpen,
    openAccount: () => setIsAccountOpen(true),
    closeAccount,
  };
}
