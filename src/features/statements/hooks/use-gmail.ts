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
    openConnect: () => router.navigate("/statements/connect"),
    openSettings: () => router.navigate(connection ? "/statements/email" : "/statements/connect"),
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

export function useConnectGmail() {
  const userId = useUnlockedUserId();
  const refresh = useRefreshGmail();
  const queryClient = useQueryClient();
  const connect = useMutation({
    mutationFn: async () => (userId ? connectGmail(userId) : false),
    onSuccess: async (isConnected) => {
      if (!isConnected) return;
      await refresh();
      void queryClient.invalidateQueries({ queryKey: statementQueryKeys.gmailCheck(userId) });
      router.replace("/statements/email");
      toast.add({ title: GMAIL_MESSAGES.connected });
      await ensureNotificationPermission();
    },
  });

  return {
    connect: () => connect.mutate(),
    isConnecting: connect.isPending,
    error: connect.isError ? GMAIL_MESSAGES.connectFailed : undefined,
    choosePdf: () => router.replace("/statements/import"),
  };
}

export function useGmailSettings() {
  const userId = useUnlockedUserId();
  const refresh = useRefreshGmail();
  const { connection, openConnect } = useGmailConnection();
  const [isDisconnectOpen, setIsDisconnectOpen] = useState(false);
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
      router.back();
      toast.add({ title: GMAIL_MESSAGES.disconnected });
      await refresh();
    },
  });

  return {
    connection,
    reconnect: openConnect,
    check: () => check.mutate(),
    isChecking: check.isPending,
    checkError:
      check.isError && !connection?.hasAccessEnded ? GMAIL_MESSAGES.checkFailed : undefined,
    isDisconnectOpen,
    openDisconnect: () => setIsDisconnectOpen(true),
    closeDisconnect: () => setIsDisconnectOpen(false),
    disconnect: () => disconnect.mutate(),
    isDisconnecting: disconnect.isPending,
  };
}
