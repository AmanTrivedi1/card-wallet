const APK_VERSION = /^(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})$/;

type ReleaseVersion = { version: string; buildNumber: number };

export function isNewerVersion(
  { version: candidate, buildNumber }: ReleaseVersion,
  installed: string | null,
  installedBuild: string | null,
): boolean {
  if (!installed || !APK_VERSION.test(installed) || !APK_VERSION.test(candidate)) return false;

  const current = installed.split(".").map(Number);
  const next = candidate.split(".").map(Number);
  const difference = next.findIndex((part, index) => part !== current[index]);
  if (difference >= 0) return next[difference] > current[difference];

  if (!installedBuild || !/^[1-9]\d*$/.test(installedBuild)) return false;
  return buildNumber > Number(installedBuild);
}
