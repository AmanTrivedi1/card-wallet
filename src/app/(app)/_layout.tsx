import { Stack } from "expo-router";
import { Button } from "@/components/ui/button";
import { StatusScreen } from "@/components/ui/status-screen";
import { useBillReminderSync } from "@/features/cards/hooks/use-bill-reminder-sync";
import { useVault } from "@/features/vault/providers/vault-provider";

/**
 * Signed-in area. The vault decides which screens are reachable:
 * no vault → setup, locked → unlock, unlocked → the app itself.
 */
export default function AppLayout() {
  const { status, retry } = useVault();
  useBillReminderSync();

  if (status === "loading") {
    return <StatusScreen loading message="Opening your vault…" />;
  }

  if (status === "error") {
    return (
      <StatusScreen
        title="Vault unavailable"
        message="We couldn't reach your vault. Check your connection and try again."
      >
        <Button variant="secondary" title="Try again" onPress={retry} />
      </StatusScreen>
    );
  }

  // Where to send the user when the screen they're on stops being allowed.
  const target =
    status === "needs-setup" ? "vault/setup" : status === "locked" ? "vault/unlock" : "(tabs)";

  return (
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
        <Stack.Screen name="cards/add" />
        <Stack.Screen name="cards/saved" />
        <Stack.Screen name="cards/[cardId]" />
        <Stack.Screen name="cards/edit/[cardId]" />
      </Stack.Protected>
    </Stack>
  );
}
