import { isTrustedApkUrl } from "@/features/releases/utils/download-url";

const release = "https://github.com/AmanTrivedi1/card-wallet/releases/download/v1.0.2-6/app.apk";

it("accepts an APK from the project's releases", () => {
  expect(isTrustedApkUrl(release)).toBe(true);
});

it.each([
  release.replace("https", "http"),
  release.replace("github.com", "github.com.evil.example"),
  release.replace("AmanTrivedi1/card-wallet", "another/project"),
  release.replace("app.apk", "app.zip"),
  release.replace("https://", "https://user:secret@"),
  release + "?redirect=example.com",
  "https://expo.dev/artifacts/eas/test.apk",
  "intent://download",
  "invalid",
])("rejects %s", (url) => {
  expect(isTrustedApkUrl(url)).toBe(false);
});
