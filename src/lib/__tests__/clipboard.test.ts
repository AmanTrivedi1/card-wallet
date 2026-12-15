import * as Clipboard from "expo-clipboard";
import { AppState, Platform } from "react-native";
import { copySensitiveText, SENSITIVE_CLIPBOARD_TTL_MS } from "@/lib/clipboard";

jest.mock("expo-clipboard", () => ({ setStringAsync: jest.fn(), getStringAsync: jest.fn() }));
const write = jest.mocked(Clipboard.setStringAsync);
const read = jest.mocked(Clipboard.getStringAsync);
const os = Platform.OS;
const initialState = AppState.currentState;
const mockListeners = new Map<string, (state: string) => void>();
jest.mock("react-native", () => ({
  Platform: { OS: "android" },
  AppState: {
    currentState: "active",
    addEventListener: (event: string, listener: (state: string) => void) => {
      mockListeners.set(event, listener);
      return { remove: () => mockListeners.delete(event) };
    },
  },
}));

beforeEach(() => {
  jest.useFakeTimers();
  jest.resetAllMocks();
  Platform.OS = "android";
  write.mockResolvedValue(true);
});

afterEach(() => {
  Platform.OS = os;
  AppState.currentState = initialState;
  mockListeners.clear();
  jest.useRealTimers();
});

it("flags Android secrets and clears the same value only after 30 seconds", async () => {
  read.mockResolvedValue("secret");
  await copySensitiveText("secret");
  expect(write).toHaveBeenCalledWith(
    "secret",
    expect.objectContaining({ android: { isSensitive: true } }),
  );
  await jest.advanceTimersByTimeAsync(29999);
  expect(read).not.toHaveBeenCalled();
  await jest.advanceTimersByTimeAsync(1);
  expect(write).toHaveBeenLastCalledWith("");
});

it("preserves unrelated clipboard text and tolerates denied reads", async () => {
  read.mockResolvedValueOnce("unrelated").mockRejectedValueOnce(new Error("denied"));
  for (const value of ["first", "second"]) {
    await copySensitiveText(value);
    await jest.advanceTimersByTimeAsync(SENSITIVE_CLIPBOARD_TTL_MS);
  }
  expect(write).toHaveBeenCalledTimes(2);
});

it("ignores a pending clear when a new copy completes during the read", async () => {
  let resolveRead!: (text: string) => void;
  read.mockReturnValueOnce(
    new Promise((resolve) => {
      resolveRead = resolve;
    }),
  );
  await copySensitiveText("first");
  await jest.advanceTimersByTimeAsync(SENSITIVE_CLIPBOARD_TTL_MS);
  await copySensitiveText("second");
  resolveRead("first");
  await jest.advanceTimersByTimeAsync(0);
  expect(write).toHaveBeenCalledTimes(2);
});

it("reports a rejected copy without scheduling cleanup", async () => {
  write.mockResolvedValue(false);
  await expect(copySensitiveText("value")).rejects.toThrow();
  await jest.advanceTimersByTimeAsync(SENSITIVE_CLIPBOARD_TTL_MS);
  expect(read).not.toHaveBeenCalled();
});

it("uses local-only native expiry on iOS without reading the clipboard", async () => {
  Platform.OS = "ios";
  const expiresAt = new Date(Date.now() + SENSITIVE_CLIPBOARD_TTL_MS);
  await copySensitiveText("private");
  expect(write).toHaveBeenCalledWith(
    "private",
    expect.objectContaining({ ios: { expiresAt, localOnly: true } }),
  );
  await jest.advanceTimersByTimeAsync(SENSITIVE_CLIPBOARD_TTL_MS);
  expect(read).not.toHaveBeenCalled();
});

it("defers an expired copy until foreground and removes the retry listener", async () => {
  read.mockResolvedValue("secret");
  await copySensitiveText("secret");
  AppState.currentState = "background";
  await jest.advanceTimersByTimeAsync(SENSITIVE_CLIPBOARD_TTL_MS);
  expect(read).not.toHaveBeenCalled();
  AppState.currentState = "active";
  mockListeners.get("change")?.("active");
  await jest.advanceTimersByTimeAsync(0);
  expect(write).toHaveBeenLastCalledWith("");
  expect(mockListeners.size).toBe(0);
});

it("rechecks after denied access without clearing a replacement", async () => {
  read.mockRejectedValueOnce(new Error("denied")).mockResolvedValueOnce("other");
  await copySensitiveText("secret");
  await jest.advanceTimersByTimeAsync(SENSITIVE_CLIPBOARD_TTL_MS);
  mockListeners.get("focus")?.("active");
  await jest.advanceTimersByTimeAsync(0);
  expect(read).toHaveBeenCalledTimes(2);
  expect(write).toHaveBeenCalledTimes(1);
});

it("cancels a deferred cleanup when another secret is copied", async () => {
  read.mockResolvedValueOnce("");
  await copySensitiveText("first");
  await jest.advanceTimersByTimeAsync(SENSITIVE_CLIPBOARD_TTL_MS);
  expect(mockListeners.size).toBeGreaterThan(0);
  await copySensitiveText("second");
  expect(mockListeners.size).toBe(0);
});
