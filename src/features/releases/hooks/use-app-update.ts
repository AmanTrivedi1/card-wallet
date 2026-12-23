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
  const { data, isLoading, isError } = useQuery({
    queryKey: ["app-release", userId],
    queryFn:
      userId && nativeApplicationVersion ? ({ signal }) => fetchLatestRelease(signal) : skipToken,
    staleTime: RELEASE_CHECK_MS,
  });

  const release =
    data && isNewerVersion(data, nativeApplicationVersion, nativeBuildVersion) ? data : null;
  const sameVersion = release?.version === nativeApplicationVersion;

  return {
    installed: sameVersion
      ? `${nativeApplicationVersion} (${nativeBuildVersion})`
      : nativeApplicationVersion,
    release: release
      ? {
          ...release,
          versionLabel: sameVersion
            ? `${release.version} (${release.buildNumber})`
            : release.version,
        }
      : null,
    isLoading,
    isError: isError || !nativeApplicationVersion,
  };
}

export function useReleaseDownload(url: string | undefined) {
  const [isOpening, setIsOpening] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  const download = async () => {
    if (!url || isOpening) return;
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
