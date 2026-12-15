import * as Clipboard from "expo-clipboard";
import { Platform } from "react-native";
import { copySensitiveText, SENSITIVE_CLIPBOARD_TTL_MS } from "@/lib/clipboard";

jest.mock("expo-clipboard", () => ({ setStringAsync: jest.fn(), getStringAsync: jest.fn() }));
const write = jest.mocked(Clipboard.setStringAsync);
const read = jest.mocked(Clipboard.getStringAsync);
const os = Platform.OS;

beforeEach(() => {
  jest.useFakeTimers();
  jest.resetAllMocks();
  Platform.OS = "android";
  write.mockResolvedValue(true);
});

afterEach(() => {
  Platform.OS = os;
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
