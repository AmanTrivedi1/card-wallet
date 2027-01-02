import { Stack } from "expo-router";
import { Toaster } from "@/components/ui/toaster";
import { useAccessRefusal } from "@/lib/connection";
import { useVault } from "@/features/vault/hooks/use-vault";
import { StatusScreen } from "@/components/ui/status-screen";
import { useIsAdmin } from "@/features/admin/hooks/use-admin";
import { useGmailCheck } from "@/features/statements/hooks/use-gmail";
import { useAppUpdate } from "@/features/releases/hooks/use-app-update";
import { useSplitRealtime } from "@/features/split/shared/use-split-realtime";
import { useBillReminderSync } from "@/features/bills/hooks/use-bill-reminder-sync";
import { useVersionTracking } from "@/features/releases/hooks/use-version-tracking";
import { AccessRefusedScreen } from "@/features/auth/components/access-refused-screen";
import { InvitationHost } from "@/features/split/invitations/components/invitation-host";
import { useOpenSharedStatement } from "@/features/statements/hooks/use-shared-statement";
import { useOpenSharedReceipt } from "@/features/split/purchases/hooks/use-shared-receipt";
import { useNotificationTap } from "@/features/split/notifications/hooks/use-notification-tap";
import { usePushRegistration } from "@/features/split/notifications/hooks/use-push-registration";
import { useSharedBillReminders } from "@/features/split/recurring/hooks/use-shared-bill-reminders";

export { ErrorScreen as ErrorBoundary } from "@/components/ui/error-screen";

export default function AppLayout() {
  const { status, retry } = useVault();
  const refusal = useAccessRefusal();
  useBillReminderSync();
  useSharedBillReminders();
  useVersionTracking();
  useAppUpdate();
  useSplitRealtime();
  usePushRegistration();
  useNotificationTap();
  useOpenSharedReceipt();
  useOpenSharedStatement();
  useGmailCheck();
  useIsAdmin();

  if (refusal) {
    return (
      <AccessRefusedScreen reason={refusal} isRetrying={status === "loading"} onRetry={retry} />
    );
  }

  if (status === "loading") {
    return <StatusScreen loading message="Opening your vault…" />;
  }

  if (status === "error") {
    return (
      <StatusScreen
        title="Vault unavailable"
        message="Couldn’t open your vault. Try again in a moment."
        onRetry={retry}
      />
    );
  }

  const target =
    status === "needs-setup" ? "vault/setup" : status === "locked" ? "vault/unlock" : "(tabs)";

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={status === "needs-setup"} redirectTo={target}>
          <Stack.Screen name="vault/setup" />
        </Stack.Protected>
        <Stack.Protected guard={status === "locked"} redirectTo={target}>
          <Stack.Screen name="vault/unlock" />
          <Stack.Screen name="vault/recover" />
        </Stack.Protected>
        <Stack.Protected guard={status === "unlocked"} redirectTo={target}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="split/expenses/choose" />
          <Stack.Screen name="split/expenses/new" />
          <Stack.Screen name="split/expenses/[expenseId]" />
          <Stack.Screen name="split/expenses/edit/[expenseId]" />
          <Stack.Screen name="split/expenses/delete/[expenseId]" />
          <Stack.Screen name="split/expenses/history/[expenseId]" />
          <Stack.Screen name="split/expenses/refund/[expenseId]" />
          <Stack.Screen name="split/expenses/comments/[expenseId]" />
          <Stack.Screen name="split/purchases/choose" />
          <Stack.Screen name="split/purchases/card/[cardId]" />
          <Stack.Screen name="split/purchases/[source]" />
          <Stack.Screen name="split/friends/[friendId]" />
          <Stack.Screen name="split/friends/balances/[friendId]" />
          <Stack.Screen name="split/settlements/choose" />
          <Stack.Screen name="split/settlements/new" />
          <Stack.Screen name="split/settlements/history" />
          <Stack.Screen name="split/settlements/[paymentId]" />
          <Stack.Screen name="split/search" />
          <Stack.Screen name="split/receipt" />
          <Stack.Screen name="split/groups/balances/[groupId]" />
          <Stack.Screen name="split/groups/new" />
          <Stack.Screen name="split/groups/[groupId]" />
          <Stack.Screen name="split/groups/edit/[groupId]" />
          <Stack.Screen name="split/groups/past" />
          <Stack.Screen name="split/groups/member/[memberId]" />
          <Stack.Screen name="split/groups/leave/[groupId]" />
          <Stack.Screen name="split/groups/delete/[groupId]" />
          <Stack.Screen name="cards/add" />
          <Stack.Screen name="cards/saved" />
          <Stack.Screen name="cards/[cardId]" />
          <Stack.Screen name="cards/edit/[cardId]" />
          <Stack.Screen name="admin/home" />
          <Stack.Screen name="admin/people" />
          <Stack.Screen name="admin/person/[personId]" />
          <Stack.Screen name="admin/message" />
          <Stack.Screen name="admin/history" />
          <Stack.Screen name="admin/health" />
          <Stack.Screen name="statements/import" />
          <Stack.Screen name="statements/email" />
          <Stack.Screen name="statements/[statementId]" />
          <Stack.Screen name="analytics/cards/[cardId]" />
          <Stack.Screen name="analytics/breakdown" />
          <Stack.Screen name="analytics/transactions" />
          <Stack.Screen name="analytics/split" />
        </Stack.Protected>
      </Stack>
      {status === "unlocked" && (
        <>
          <InvitationHost />
          <Toaster />
        </>
      )}
    </>
  );
}
