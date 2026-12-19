import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import { z } from "zod";
import { isTrustedApkUrl } from "@/features/releases/utils/download-url";
import { env } from "@/lib/env";
import { supabase } from "@/lib/supabase";

const releaseSchema = z.object({
  version: z.string(),
  build_number: z.number().int().positive(),
  download_url: z.string().refine((value) => isTrustedApkUrl(value, env.EXPO_PUBLIC_SUPABASE_URL)),
  release_notes: z.string(),
});

export async function fetchLatestRelease(signal: AbortSignal) {
  const { data, error } = await supabase
    .from("app_releases")
    .select("version, build_number, download_url, release_notes")
    .order("released_at", { ascending: false })
    .limit(1)
    .abortSignal(signal)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  const release = releaseSchema.parse(data);
  return {
    version: release.version,
    buildNumber: release.build_number,
    downloadUrl: release.download_url,
    notes: release.release_notes
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
  };
}

type Installation = {
  userId: string;
  version: string;
  build: string | null;
  updateId: string | null;
};

export async function recordInstallation({ userId, version, build, updateId }: Installation) {
  const key = `release-installation.${userId}`;
  let installationId = await SecureStore.getItemAsync(key);
  if (!installationId) {
    installationId = Crypto.randomUUID();
    await SecureStore.setItemAsync(key, installationId);
  }

  const { error } = await supabase.from("user_app_versions").upsert(
    {
      user_id: userId,
      installation_id: installationId,
      app_version: version,
      build_number: build,
      ota_update_id: updateId,
    },
    { onConflict: "user_id,installation_id" },
  );
  if (error) throw error;
}
