import { z } from "zod";
import * as Crypto from "expo-crypto";
import { supabase } from "@/lib/supabase";
import * as SecureStore from "expo-secure-store";
import { isTrustedApkUrl } from "@/features/releases/utils/download-url";

const LATEST_RELEASE_URL = "https://api.github.com/repos/AmanTrivedi1/card-wallet/releases/latest";
// The tag holds both numbers: v1.0.2-6 is version 1.0.2, build 6.
const RELEASE_TAG = /^v(\d+\.\d+\.\d+)-([1-9]\d*)$/;
const NOT_FOUND = 404;

const releaseSchema = z.object({
  tag_name: z.string().regex(RELEASE_TAG),
  body: z.string().nullable(),
  assets: z.array(z.object({ browser_download_url: z.string() })),
});

/** GitHub leaves drafts and pre-releases out of the latest release. */
export async function fetchLatestRelease(signal: AbortSignal) {
  const response = await fetch(LATEST_RELEASE_URL, { signal });
  if (response.status === NOT_FOUND) return null;
  if (!response.ok) throw new Error("Releases unavailable");

  const { tag_name: tag, body, assets } = releaseSchema.parse(await response.json());
  const [, version = "", build] = RELEASE_TAG.exec(tag) ?? [];
  const downloadUrl = assets.map((asset) => asset.browser_download_url).find(isTrustedApkUrl);
  if (!downloadUrl) throw new Error("Release has no APK");
  return {
    version,
    buildNumber: Number(build),
    downloadUrl,
    notes: (body ?? "")
      .split("\n")
      .map((line) => line.replace(/^\s*[-*]\s+/, "").trim())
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
