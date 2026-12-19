import { isTrustedApkUrl } from "@/features/releases/utils/download-url";

const project = "https://project.supabase.co";
describe("APK download destinations", () => {
  it.each([
    "https://expo.dev/artifacts/eas/Ab_123.apk",
    "https://github.com/AmanTrivedi1/card-wallet/releases/download/v1.0.2/card-wallet.apk",
    project + "/storage/v1/object/public/app-releases/card-wallet-1.0.2.apk",
  ])("accepts a direct release link on %s", (url) => {
    expect(isTrustedApkUrl(url, project)).toBe(true);
  });

  it.each([
    "http://expo.dev/artifacts/eas/test.apk",
    "https://expo.dev.evil.example/artifacts/eas/test.apk",
    "https://github.com/another/project/releases/download/v1/app.apk",
    "https://other.supabase.co/storage/v1/object/public/app-releases/test.apk",
    "https://expo.dev/artifacts/eas/test.apk?redirect=example.com",
    "intent://download",
    "invalid",
  ])("rejects %s", (url) => {
    expect(isTrustedApkUrl(url, project)).toBe(false);
  });
});
