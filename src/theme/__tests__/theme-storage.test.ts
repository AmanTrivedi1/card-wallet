import * as SecureStore from "expo-secure-store";
import { DEFAULT_THEME } from "@/theme/theme.types";
import { loadTheme, saveTheme } from "@/theme/theme-storage";

jest.mock("expo-secure-store", () => ({ getItemAsync: jest.fn(), setItemAsync: jest.fn() }));

describe("theme storage", () => {
  it.each([
    null,
    '{"mode":"light","accent":"lime","customColor":"#bad"}',
    "invalid",
    "null",
    '{"mode":"system","accent":"lime"}',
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

  it("resets only the color when a saved accent was removed", async () => {
    const sizes = { text: "large", buttons: "normal", corners: "small" };
    const saved = JSON.stringify({ mode: "light", accent: "gold", sizes });
    jest.mocked(SecureStore.getItemAsync).mockResolvedValueOnce(saved);
    expect(await loadTheme()).toEqual({ mode: "light", accent: "lime", sizes });
  });

  it("stores the original custom color along with its fallback preset", async () => {
    const preference = { mode: "light", accent: "peach", customColor: "#FFFFFF" } as const;
    await saveTheme(preference);
    expect(SecureStore.setItemAsync).toHaveBeenLastCalledWith(
      "card-wallet.appearance",
      JSON.stringify(preference),
    );
    jest.mocked(SecureStore.getItemAsync).mockResolvedValueOnce(JSON.stringify(preference));
    expect(await loadTheme()).toEqual(preference);
  });

  it("restores chosen sizes, and keeps the colors when the sizes are unreadable", async () => {
    const colors = { mode: "light", accent: "rose" } as const;
    const sizes = { text: "large", buttons: "small", corners: "normal" } as const;
    const stored = jest.mocked(SecureStore.getItemAsync);
    stored.mockResolvedValueOnce(JSON.stringify({ ...colors, sizes }));
    expect(await loadTheme()).toEqual({ ...colors, sizes });
    stored.mockResolvedValueOnce(JSON.stringify({ ...colors, sizes: { text: "huge" } }));
    expect(await loadTheme()).toEqual(colors);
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
