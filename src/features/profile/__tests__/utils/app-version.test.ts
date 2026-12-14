import { formatAppVersion, getUpdateInfo } from "@/features/profile/utils/app-version";

describe("Profile version labels", () => {
  const id = "97ab90d2-83f8-4567-9b39-31596be22cc9";

  it("shows the installed version without inventing a fallback version", () => {
    expect(formatAppVersion("1.0.1", "12")).toBe("Card Wallet v1.0.1 (12)");
    expect(formatAppVersion("1.0.1", null)).toBe("Card Wallet v1.0.1");
    expect(formatAppVersion(null, "12")).toBe("Card Wallet (12)");
    expect(formatAppVersion(null, null)).toBe("Card Wallet");
  });

  it("shows eight characters and keeps the full ID for copying", () => {
    expect(getUpdateInfo(id, false, false)).toEqual({ label: "Update · 97ab90d2", id });
  });

  it("distinguishes an embedded update ID from a downloaded update", () => {
    expect(getUpdateInfo(id, true, false)).toEqual({
      label: "Update · Bundled with app",
      id: null,
    });
  });

  it("identifies development sessions and missing release metadata", () => {
    expect(getUpdateInfo(id, false, true)).toEqual({
      label: "Update · Local development",
      id: null,
    });
    expect(getUpdateInfo(null, false, false)).toEqual({
      label: "Update · Unavailable",
      id: null,
    });
  });
});
