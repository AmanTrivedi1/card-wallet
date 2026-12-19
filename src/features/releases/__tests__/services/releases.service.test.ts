import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import { recordInstallation } from "@/features/releases/services/releases.service";

const mockUpsert = jest.fn();
jest.mock("@/lib/supabase", () => ({
  supabase: { from: () => ({ upsert: mockUpsert }) },
}));
jest.mock("@/lib/env", () => ({ env: { EXPO_PUBLIC_SUPABASE_URL: "https://example.test" } }));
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
