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
    expect(isNewerVersion(candidate, installed)).toBe(expected);
  });
});
