import * as Clipboard from "expo-clipboard";

/** How long copied secrets stay on the clipboard. See architecture.md §8.2. */
export const SENSITIVE_CLIPBOARD_TTL_MS = 30_000;

let clearTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * Copies a secret (recovery key, card number, CVV) and clears the clipboard
 * after 30 seconds. The timer survives screen changes on purpose.
 */
export async function copySensitiveText(value: string): Promise<void> {
  await Clipboard.setStringAsync(value);

  if (clearTimer) {
    clearTimeout(clearTimer);
  }
  clearTimer = setTimeout(() => {
    clearTimer = null;
    void Clipboard.setStringAsync("");
  }, SENSITIVE_CLIPBOARD_TTL_MS);
}
