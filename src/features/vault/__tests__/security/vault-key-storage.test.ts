import * as SecureStore from "expo-secure-store";
import {
  forgetBiometricKey,
  hasBiometricVaultKey,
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
