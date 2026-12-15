import * as Clipboard from "expo-clipboard";
import { Platform } from "react-native";

export const SENSITIVE_CLIPBOARD_TTL_MS = 30_000;

let clearTimer: ReturnType<typeof setTimeout> | undefined;
let revision = 0;

async function clearIfUnchanged(value: string, copy: number) {
  try {
    const current = await Clipboard.getStringAsync();
    if (copy === revision && current === value) {
      await Clipboard.setStringAsync("");
    }
  } catch {
    // Android can deny clipboard access while the app is in the background.
  }
}

export async function copySensitiveText(value: string): Promise<void> {
  const copied = await Clipboard.setStringAsync(value, {
    android: { isSensitive: true },
    ios: { localOnly: true, expiresAt: new Date(Date.now() + SENSITIVE_CLIPBOARD_TTL_MS) },
  });
  if (!copied) throw new Error("Clipboard write failed.");
  if (Platform.OS === "ios") return;

  const copy = ++revision;
  clearTimeout(clearTimer);
  clearTimer = setTimeout(() => {
    clearTimer = undefined;
    void clearIfUnchanged(value, copy);
  }, SENSITIVE_CLIPBOARD_TTL_MS);
}
