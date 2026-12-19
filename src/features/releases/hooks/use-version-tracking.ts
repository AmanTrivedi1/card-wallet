import { nativeApplicationVersion, nativeBuildVersion } from "expo-application";
import * as Updates from "expo-updates";
import { useEffect } from "react";
import { Platform } from "react-native";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { recordInstallation } from "@/features/releases/services/releases.service";
import { useVault } from "@/features/vault/hooks/use-vault";

export function useVersionTracking() {
  const { user } = useAuth();
  const { status } = useVault();
  const userId = user?.id;

  useEffect(() => {
    if (
      __DEV__ ||
      Platform.OS !== "android" ||
      status !== "unlocked" ||
      !userId ||
      !nativeApplicationVersion
    )
      return;
    void recordInstallation({
      userId,
      version: nativeApplicationVersion,
      build: nativeBuildVersion,
      updateId: Updates.isEmbeddedLaunch ? null : Updates.updateId,
    }).catch(() => undefined);
  }, [status, userId]);
}
