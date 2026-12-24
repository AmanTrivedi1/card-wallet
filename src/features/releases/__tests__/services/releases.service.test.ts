import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import {
  fetchLatestRelease,
  recordInstallation,
} from "@/features/releases/services/releases.service";

const mockUpsert = jest.fn();
jest.mock("@/lib/supabase", () => ({
  supabase: { from: () => ({ upsert: mockUpsert }) },
}));
jest.mock("expo-crypto", () => ({ randomUUID: jest.fn() }));
jest.mock("expo-secure-store", () => ({ getItemAsync: jest.fn(), setItemAsync: jest.fn() }));

it("keeps one installation per account across upgrades and records OTA identity separately", async () => {
  const storage = new Map<string, string>();
  jest.mocked(SecureStore.getItemAsync).mockImplementation(async (key) => storage.get(key) ?? null);
  jest.mocked(SecureStore.setItemAsync).mockImplementation(async (key, value) => {
    storage.set(key, value);
  });
  jest.mocked(Crypto.randomUUID).mockReturnValueOnce("install-a").mockReturnValueOnce("install-b");
  mockUpsert.mockResolvedValue({ error: null });
  const initial = { userId: "a", version: "1.0.1", build: "1", updateId: null };
  await recordInstallation(initial);
  await recordInstallation({ ...initial, version: "1.0.2", updateId: "ota-id" });
  await recordInstallation({ ...initial, userId: "b" });
  expect(mockUpsert.mock.calls.map(([row]) => row)).toEqual([
    {
      user_id: "a",
      installation_id: "install-a",
      app_version: "1.0.1",
      build_number: "1",
      ota_update_id: null,
    },
    {
      user_id: "a",
      installation_id: "install-a",
      app_version: "1.0.2",
      build_number: "1",
      ota_update_id: "ota-id",
    },
    {
      user_id: "b",
      installation_id: "install-b",
      app_version: "1.0.1",
      build_number: "1",
      ota_update_id: null,
    },
  ]);
});

describe("latest release", () => {
  const github = jest.spyOn(globalThis, "fetch");
  const { signal } = new AbortController();
  const apk =
    "https://github.com/AmanTrivedi1/card-wallet/releases/download/v1.0.2-6/card-wallet.apk";
  const release = {
    tag_name: "v1.0.2-6",
    body: "- Faster screens\r\n\r\n* New loading effect",
    assets: [{ browser_download_url: apk }],
  };
  const answer = (body: object, status = 200) =>
    github.mockResolvedValueOnce({
      status,
      ok: status === 200,
      json: async () => body,
    } as Response);

  it("reads the version, build, notes and APK of a release", async () => {
    answer(release);
    await expect(fetchLatestRelease(signal)).resolves.toEqual({
      version: "1.0.2",
      buildNumber: 6,
      downloadUrl: apk,
      notes: ["Faster screens", "New loading effect"],
    });
  });

  it("finds nothing before the first release", async () => {
    answer({}, 404);
    await expect(fetchLatestRelease(signal)).resolves.toBeNull();
  });

  it.each([
    ["a tag without a build number", { ...release, tag_name: "v1.0.2" }, 200],
    ["a release without an APK", { ...release, assets: [] }, 200],
    [
      "an APK from somewhere else",
      { ...release, assets: [{ browser_download_url: "https://example.com/app.apk" }] },
      200,
    ],
    ["a refused request", {}, 403],
  ])("refuses %s", async (_, body, status) => {
    answer(body, status);
    await expect(fetchLatestRelease(signal)).rejects.toThrow();
  });
});
