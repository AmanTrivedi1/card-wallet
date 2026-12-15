import * as Clipboard from "expo-clipboard";
import { AppState, Platform } from "react-native";

export const SENSITIVE_CLIPBOARD_TTL_MS = 30_000;

let clearTimer: ReturnType<typeof setTimeout> | undefined;
let revision = 0;
let cancelRetry: (() => void) | undefined;

function retryOnForeground(value: string, copy: number) {
  if (copy !== revision || cancelRetry) return;
  const retry = () => {
    if (copy !== revision) return;
    cancelRetry?.();
    void clearIfUnchanged(value, copy, false);
  };
  const change = AppState.addEventListener("change", (state) => {
    if (state === "active") retry();
  });
  const focus = AppState.addEventListener("focus", retry);
  cancelRetry = () => {
    change.remove();
    focus.remove();
    cancelRetry = undefined;
  };
}

async function clearIfUnchanged(value: string, copy: number, canRetry = true) {
  const retry = canRetry && Platform.OS === "android";
  if (retry && AppState.currentState === "background") {
    retryOnForeground(value, copy);
    return;
  }
  try {
    const current = await Clipboard.getStringAsync();
    if (copy === revision && current === value) {
      const cleared = await Clipboard.setStringAsync("");
      if (!cleared && retry) retryOnForeground(value, copy);
    } else if (retry && !current) {
      // Android can also return empty text while focus is temporarily lost.
      retryOnForeground(value, copy);
    }
  } catch {
    if (retry) retryOnForeground(value, copy);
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
  cancelRetry?.();
  clearTimeout(clearTimer);
  clearTimer = setTimeout(() => {
    clearTimer = undefined;
    void clearIfUnchanged(value, copy);
  }, SENSITIVE_CLIPBOARD_TTL_MS);
}
