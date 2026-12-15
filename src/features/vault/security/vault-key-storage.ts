import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

/*
 * Keeps a copy of the vault key on this phone, behind fingerprint/face
 * authentication (Android Keystore via expo-secure-store), so daily unlocks
 * don't need the passphrase. Deleted on sign-out. See architecture.md §8.1 step 4.
 */

const BIOMETRIC_OPTIONS: SecureStore.SecureStoreOptions = {
  requireAuthentication: true,
  authenticationPrompt: "Unlock your vault",
};

// Sign-out must delete the key after any enrollment already in flight.
let pendingWrite: Promise<void> = Promise.resolve();

function storageKey(userId: string) {
  return `cardwallet.vault-key.${userId}`;
}

/** True when this device can protect the key with biometrics. */
export function canUseBiometricUnlock(): boolean {
  return Platform.OS !== "web" && SecureStore.canUseBiometricAuthentication();
}

/** Stores the vault key behind biometrics. Returns false if the user cancels or it fails. */
async function saveBiometricVaultKey(userId: string, encodedKey: string): Promise<boolean> {
  if (!canUseBiometricUnlock()) {
    return false;
  }
  try {
    await SecureStore.setItemAsync(storageKey(userId), encodedKey, BIOMETRIC_OPTIONS);
    return true;
  } catch {
    return false;
  }
}

/** Shows the biometric prompt and returns the stored key, or null if missing, cancelled or invalid. */
export async function readBiometricVaultKey(userId: string): Promise<string | null> {
  if (!canUseBiometricUnlock()) {
    return null;
  }
  try {
    return await SecureStore.getItemAsync(storageKey(userId), BIOMETRIC_OPTIONS);
  } catch {
    return null;
  }
}

/** Removes the stored key (sign-out, or when it stops working, e.g. new fingerprint enrolled). */
async function deleteBiometricVaultKey(userId: string): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }
  try {
    await SecureStore.deleteItemAsync(storageKey(userId), BIOMETRIC_OPTIONS);
  } catch {
    // Nothing stored, or already invalidated: nothing to clean up.
  }
}

/** True if a biometric copy of the key exists, without prompting. */
export async function hasBiometricVaultKey(userId: string): Promise<boolean> {
  if (!canUseBiometricUnlock()) {
    return false;
  }
  await pendingWrite;
  // Reading without requireAuthentication fails for protected items, so track
  // the opt-in separately in a plain (non-secret) flag.
  return (await SecureStore.getItemAsync(`${storageKey(userId)}.enabled`)) === "true";
}

async function setBiometricVaultKeyFlag(userId: string, enabled: boolean): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }
  if (enabled) {
    await SecureStore.setItemAsync(`${storageKey(userId)}.enabled`, "true");
  } else {
    await SecureStore.deleteItemAsync(`${storageKey(userId)}.enabled`);
  }
}

export function storeBiometricKey(userId: string, encodedKey: string): Promise<boolean> {
  const result = pendingWrite
    .then(async () => {
      if (!(await saveBiometricVaultKey(userId, encodedKey))) return false;
      await setBiometricVaultKeyFlag(userId, true);
      return true;
    })
    .catch(() => false);
  pendingWrite = result.then(() => undefined);
  return result;
}

export function forgetBiometricKey(userId: string): Promise<void> {
  pendingWrite = pendingWrite
    .then(async () => {
      await deleteBiometricVaultKey(userId);
      await setBiometricVaultKeyFlag(userId, false);
    })
    .catch(() => undefined);
  return pendingWrite;
}
