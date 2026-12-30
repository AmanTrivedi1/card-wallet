export const RELEASE_MESSAGES = {
  ready: (version: string) => `Version ${version} is ready`,
  seeChanges: "See what’s new",
  titleStart: "What’s ",
  titleAccent: "new",
  newVersion: "New version",
  installed: (version: string) => `Installed version ${version}`,
  download: "Download APK",
  later: "Maybe later",
  failed: "Couldn’t open the download link. Try again.",
  installHint: "Open the downloaded APK and confirm installation in Android.",
} as const;
