import * as SecureStore from "expo-secure-store";
import { loadTheme, saveTheme } from "@/theme/theme-storage";
import { DEFAULT_THEME } from "@/theme/theme.types";

jest.mock("expo-secure-store", () => ({ getItemAsync: jest.fn(), setItemAsync: jest.fn() }));

describe("theme storage", () => {
  it.each([
    null,
    "invalid",
    "null",
    '{"mode":"system","accent":"lime"}',
    '{"mode":"light","accent":"red"}',
    '{"mode":"light"}',
  ])("falls back to Dark + Lime for %p", async (raw) => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValueOnce(raw);
    expect(await loadTheme()).toEqual({ mode: "dark", accent: "lime" });
  });

  it("restores a confirmed choice using the same device key", async () => {
    const preference = { mode: "light", accent: "rose" } as const;
    await saveTheme(preference);
    const [key, raw] = jest.mocked(SecureStore.setItemAsync).mock.calls[0]!;
    jest.mocked(SecureStore.getItemAsync).mockResolvedValueOnce(raw);
    expect(await loadTheme()).toEqual(preference);
    expect(SecureStore.getItemAsync).toHaveBeenLastCalledWith(key);
  });

  it("allows startup even when storage is unavailable", async () => {
    jest.mocked(SecureStore.getItemAsync).mockRejectedValueOnce(new Error("Unavailable"));
    expect(await loadTheme()).toEqual(DEFAULT_THEME);
  });

  it("reports save failures so the user can retry", async () => {
    jest.mocked(SecureStore.setItemAsync).mockRejectedValueOnce(new Error("Unavailable"));
    await expect(saveTheme(DEFAULT_THEME)).rejects.toThrow("Unavailable");
  });
});
