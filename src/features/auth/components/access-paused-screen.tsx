import { useState } from "react";
import { Mail } from "lucide-react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { IconButton } from "@/components/ui/icon-button";
import { StatusScreen } from "@/components/ui/status-screen";
import { useSignOut } from "@/features/auth/hooks/use-sign-out";
import { SUPPORT_EMAIL, writeToSupport } from "@/lib/support-email";
import { useUserIdentity } from "@/features/auth/hooks/use-user-identity";
import { ACCESS_PAUSED_MESSAGES as messages } from "@/features/auth/auth.messages";

export type AccessPausedScreenProps = { isRetrying: boolean; onRetry: () => void };

export function AccessPausedScreen({ isRetrying, onRetry }: AccessPausedScreenProps) {
  const { email } = useUserIdentity();
  const [hasEmailApp, setHasEmailApp] = useState(true);
  const { signOut, isSigningOut, signOutError } = useSignOut();
  const askForHelp = async () =>
    setHasEmailApp(await writeToSupport(messages.emailSubject, messages.emailBody(email)));
  return (
    <StatusScreen
      corner={
        <IconButton
          icon={Mail}
          label={messages.askForHelp}
          variant="square"
          onPress={() => void askForHelp()}
        />
      }
      title={messages.title}
      message={messages.body}
      isRetrying={isRetrying}
      onRetry={onRetry}
    >
      <Button
        variant="secondary"
        title={messages.logOut}
        loading={isSigningOut}
        onPress={() => void signOut()}
      />
      {hasEmailApp ? null : (
        <Notice className="mt-space-md" message={messages.noEmailApp(SUPPORT_EMAIL)} />
      )}
      {signOutError ? <Notice className="mt-space-md" message={signOutError} /> : null}
    </StatusScreen>
  );
}
