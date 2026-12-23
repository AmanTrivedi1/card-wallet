import * as Updates from "expo-updates";
import * as Clipboard from "expo-clipboard";
import { useEffect, useState } from "react";
import { useVault } from "@/features/vault/hooks/use-vault";
import { useSignOut } from "@/features/auth/hooks/use-sign-out";
import { PROFILE_MESSAGES } from "@/features/profile/profile.messages";
import { useUserIdentity } from "@/features/auth/hooks/use-user-identity";
import { nativeApplicationVersion, nativeBuildVersion } from "expo-application";
import { formatAppVersion, getUpdateInfo } from "@/features/profile/utils/app-version";

const COPY_MESSAGE_MS = 2500;

export function useProfile() {
  const identity = useUserIdentity();
  const { signOut, isSigningOut, signOutError } = useSignOut();
  const { lock } = useVault();
  const [isLogOutOpen, setIsLogOutOpen] = useState(false);
  const [copyMessage, setCopyMessage] = useState<string>();
  const { id, label } = getUpdateInfo(Updates.updateId, Updates.isEmbeddedLaunch, __DEV__);

  useEffect(() => {
    if (!copyMessage) return;
    const timeout = setTimeout(() => setCopyMessage(undefined), COPY_MESSAGE_MS);
    return () => clearTimeout(timeout);
  }, [copyMessage]);

  const copyUpdateId = async () => {
    if (!id) return;
    try {
      const copied = await Clipboard.setStringAsync(id);
      setCopyMessage(copied ? PROFILE_MESSAGES.updateCopied : PROFILE_MESSAGES.updateCopyFailed);
    } catch {
      setCopyMessage(PROFILE_MESSAGES.updateCopyFailed);
    }
  };

  const logOut = () => {
    setIsLogOutOpen(false);
    void signOut();
  };

  return {
    ...identity,
    lockVault: lock,
    isLogOutOpen,
    openLogOut: () => setIsLogOutOpen(true),
    closeLogOut: () => setIsLogOutOpen(false),
    logOut,
    isSigningOut,
    signOutError,
    versionLabel: formatAppVersion(nativeApplicationVersion, nativeBuildVersion),
    updateLabel: copyMessage ?? label,
    copyUpdateId: id ? copyUpdateId : undefined,
  };
}
