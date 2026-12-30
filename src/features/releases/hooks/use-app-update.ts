import { useState } from "react";
import { Linking, Platform } from "react-native";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { skipToken, useQuery } from "@tanstack/react-query";
import { useVault } from "@/features/vault/hooks/use-vault";
import { isNewerVersion } from "@/features/releases/utils/compare-version";
import { nativeApplicationVersion, nativeBuildVersion } from "expo-application";
import { fetchLatestRelease } from "@/features/releases/services/releases.service";

const RELEASE_CHECK_MS = 5 * 60_000;

export function useAppUpdate() {
  const { user } = useAuth();
  const { status } = useVault();
  const userId = status === "unlocked" && Platform.OS === "android" ? user?.id : null;
  const { data } = useQuery({
    queryKey: ["app-release", userId],
    queryFn:
      userId && nativeApplicationVersion ? ({ signal }) => fetchLatestRelease(signal) : skipToken,
    staleTime: RELEASE_CHECK_MS,
  });

  if (
    !data ||
    !nativeApplicationVersion ||
    !isNewerVersion(data, nativeApplicationVersion, nativeBuildVersion)
  )
    return null;
  const isRebuild = data.version === nativeApplicationVersion;
  return {
    ...data,
    versionLabel: isRebuild ? `${data.version} (${data.buildNumber})` : data.version,
    installedLabel: isRebuild
      ? `${nativeApplicationVersion} (${nativeBuildVersion})`
      : nativeApplicationVersion,
  };
}

export type AppUpdate = NonNullable<ReturnType<typeof useAppUpdate>>;

export function useReleaseDownload(url: string) {
  const [isOpening, setIsOpening] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  const download = async () => {
    if (isOpening) return;
    setIsOpening(true);
    setHasFailed(false);
    try {
      await Linking.openURL(url);
    } catch {
      setHasFailed(true);
    } finally {
      setIsOpening(false);
    }
  };

  return { download, isOpening, hasFailed };
}
