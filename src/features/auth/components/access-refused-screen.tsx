import { useState } from "react";
import { Mail } from "lucide-react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import type { AccessRefusal } from "@/lib/connection";
import { IconButton } from "@/components/ui/icon-button";
import { StatusScreen } from "@/components/ui/status-screen";
import { useSignOut } from "@/features/auth/hooks/use-sign-out";
import { SUPPORT_EMAIL, writeToSupport } from "@/lib/support-email";
import { useUserIdentity } from "@/features/auth/hooks/use-user-identity";
import {
  ACCESS_PAUSED_MESSAGES as messages,
  APP_PAUSED_MESSAGES,
} from "@/features/auth/auth.messages";

export type AccessRefusedScreenProps = {
  reason: AccessRefusal;
  isRetrying: boolean;
  onRetry: () => void;
};

export function AccessRefusedScreen({ reason, isRetrying, onRetry }: AccessRefusedScreenProps) {
  const { email } = useUserIdentity();
  const [hasEmailApp, setHasEmailApp] = useState(true);
  const { signOut, isSigningOut, signOutError } = useSignOut();
  if (reason === "appPaused")
    return (
      <StatusScreen
        title={APP_PAUSED_MESSAGES.title}
        message={APP_PAUSED_MESSAGES.body}
        isRetrying={isRetrying}
        onRetry={onRetry}
      />
    );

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
