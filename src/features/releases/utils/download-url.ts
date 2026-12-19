// Only open direct APK links from the project's release hosts.
export function isTrustedApkUrl(value: string, supabaseUrl: string): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) {
      return false;
    }

    if (url.origin === "https://expo.dev") {
      return /^\/artifacts\/eas\/[\w-]+\.apk$/.test(url.pathname);
    }
    if (url.origin === "https://github.com") {
      return /^\/AmanTrivedi1\/card-wallet\/releases\/download\/[\w.-]+\/[\w.-]+\.apk$/i.test(
        url.pathname,
      );
    }
    return (
      url.origin === new URL(supabaseUrl).origin &&
      /^\/storage\/v1\/object\/public\/app-releases\/[\w.-]+\.apk$/.test(url.pathname)
    );
  } catch {
    return false;
  }
}
