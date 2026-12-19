import { skipToken, useQuery } from "@tanstack/react-query";
import { nativeApplicationVersion } from "expo-application";
import { Platform } from "react-native";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { fetchLatestRelease } from "@/features/releases/services/releases.service";
import { isNewerVersion } from "@/features/releases/utils/compare-version";
import { useVault } from "@/features/vault/hooks/use-vault";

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

  return {
    installed: nativeApplicationVersion,
    release: data && isNewerVersion(data.version, nativeApplicationVersion) ? data : null,
    isLoading,
    isError: isError || !nativeApplicationVersion,
  };
}
