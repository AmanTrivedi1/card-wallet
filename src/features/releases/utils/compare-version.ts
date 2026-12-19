const APK_VERSION = /^(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})$/;

export function isNewerVersion(candidate: string, installed: string | null): boolean {
  if (!installed || !APK_VERSION.test(installed) || !APK_VERSION.test(candidate)) return false;

  const current = installed.split(".").map(Number);
  const next = candidate.split(".").map(Number);
  const difference = next.findIndex((part, index) => part !== current[index]);
  return difference >= 0 && next[difference] > current[difference];
}
