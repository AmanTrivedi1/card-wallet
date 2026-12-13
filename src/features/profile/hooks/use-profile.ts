import Constants from "expo-constants";
import { useState } from "react";
import { useUserIdentity } from "@/features/auth/hooks/use-user-identity";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { PROFILE_MESSAGES } from "@/features/profile/profile.messages";
import { useVault } from "@/features/vault/providers/vault-provider";

export function useProfile() {
  const identity = useUserIdentity();
  const { signOut } = useAuth();
  const { lock } = useVault();
  const [isLogOutOpen, setIsLogOutOpen] = useState(false);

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
    versionLabel: PROFILE_MESSAGES.version(Constants.expoConfig?.version ?? "1.0.0"),
  };
}
