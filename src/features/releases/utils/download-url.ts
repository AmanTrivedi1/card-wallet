const RELEASE_APK = /^\/AmanTrivedi1\/card-wallet\/releases\/download\/[\w.-]+\/[\w.-]+\.apk$/i;

/** Only a direct APK link from the project's own GitHub releases. */
export function isTrustedApkUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      url.origin === "https://github.com" &&
      !(url.username || url.password || url.search || url.hash) &&
      RELEASE_APK.test(url.pathname)
    );
  } catch {
    return false;
  }
}
