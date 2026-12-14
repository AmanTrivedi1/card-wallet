import { PROFILE_MESSAGES } from "@/features/profile/profile.messages";

export function formatAppVersion(version: string | null, build: string | null): string {
  const versionLabel = version ? ` v${version}` : "";
  const buildLabel = build ? ` (${build})` : "";
  return `${PROFILE_MESSAGES.appName}${versionLabel}${buildLabel}`;
}

export function getUpdateInfo(id: string | null, isEmbedded: boolean, isDevelopment: boolean) {
  if (isDevelopment) return { label: PROFILE_MESSAGES.localUpdate, id: null };
  if (isEmbedded) return { label: PROFILE_MESSAGES.bundledUpdate, id: null };
  if (!id) return { label: PROFILE_MESSAGES.unavailableUpdate, id: null };
  return { label: PROFILE_MESSAGES.update(id.slice(0, 8)), id };
}
