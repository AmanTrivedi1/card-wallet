import * as SecureStore from "expo-secure-store";
import {
  forgetBiometricKey,
  hasBiometricVaultKey,
  readBiometricVaultKey,
  storeBiometricKey,
} from "@/features/vault/security/vault-key-storage";

jest.mock("expo-secure-store", () => ({
  canUseBiometricAuthentication: () => true,
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

it("finishes pending biometric enrollment before deleting both entries on logout", async () => {
  const save = storeBiometricKey("a", "encoded");
  await Promise.resolve(); // Enrollment is already in progress.
  const remove = forgetBiometricKey("a");
  const flag = hasBiometricVaultKey("a");
  await Promise.all([save, remove, flag]);
  const set = jest.mocked(SecureStore.setItemAsync);
  const erase = jest.mocked(SecureStore.deleteItemAsync);
  expect(set).toHaveBeenCalledTimes(2);
  expect(erase).toHaveBeenCalledWith(
    "cardwallet.vault-key.a",
    expect.objectContaining({ requireAuthentication: true }),
  );
  expect(erase).toHaveBeenCalledWith("cardwallet.vault-key.a.enabled");
  expect(erase.mock.invocationCallOrder[0]).toBeGreaterThan(set.mock.invocationCallOrder[1]);
  expect(jest.mocked(SecureStore.getItemAsync).mock.invocationCallOrder[0]).toBeGreaterThan(
    erase.mock.invocationCallOrder[1],
  );
});

it("retries a transient failure and still removes the enabled flag", async () => {
  const erase = jest.mocked(SecureStore.deleteItemAsync);
  erase.mockClear().mockRejectedValueOnce(new Error("busy"));
  await forgetBiometricKey("b");
  expect(erase).toHaveBeenCalledWith("cardwallet.vault-key.b.enabled");
  expect(erase.mock.calls.filter(([key]) => key === "cardwallet.vault-key.b")).toHaveLength(2);
});

it("blocks biometric access after persistent failure and retries cleanup on login", async () => {
  const warn = jest.spyOn(console, "warn").mockImplementation(() => undefined);
  const erase = jest.mocked(SecureStore.deleteItemAsync);
  erase.mockClear().mockRejectedValue(new Error("busy"));
  try {
    await forgetBiometricKey("c");
    expect(warn).toHaveBeenCalled();
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
      "cardwallet.vault-key.c.enabled",
      "revoked",
    );
    await expect(readBiometricVaultKey("c")).resolves.toBeNull();
    erase.mockResolvedValue(undefined);
    await expect(hasBiometricVaultKey("c")).resolves.toBe(false);
    expect(erase).toHaveBeenCalledTimes(6);
  } finally {
    erase.mockResolvedValue(undefined);
    warn.mockRestore();
  }
});
