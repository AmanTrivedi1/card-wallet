import { isNewerVersion } from "@/features/releases/utils/compare-version";

describe("Android APK version comparison", () => {
  it.each([
    ["1.0.2", "1.0.1", true],
    ["1.0.2", "1.0.2", false],
    ["1.0.1", "1.0.2", false],
    ["1.0.10", "1.0.9", true],
    ["1.1.0", "1.0.10", true],
    ["1.9.9", "2.0.0", false],
    ["1.0.3", null, false],
    ["1.0.3", "unknown", false],
    ["1.0.3-beta", "1.0.2", false],
    ["1.0.3.1", "1.0.2", false],
  ] as const)("compares release %s with installed %s", (candidate, installed, expected) => {
    expect(isNewerVersion({ version: candidate, buildNumber: 2 }, installed, "2")).toBe(expected);
  });
  it.each([
    ["1", true],
    ["2", false],
    ["3", false],
    [null, false],
    ["unknown", false],
    ["0", false],
  ] as const)("checks the installed build %s when versions match", (installedBuild, expected) => {
    expect(isNewerVersion({ version: "1.0.2", buildNumber: 2 }, "1.0.2", installedBuild)).toBe(
      expected,
    );
  });

  it("compares builds numerically and gives the app version priority", () => {
    const release = { version: "1.0.2", buildNumber: 10 };
    expect(isNewerVersion(release, "1.0.2", "9")).toBe(true);
    expect(isNewerVersion(release, "1.0.3", "1")).toBe(false);
    expect(isNewerVersion(release, "1.0.1", "11")).toBe(true);
  });
});
