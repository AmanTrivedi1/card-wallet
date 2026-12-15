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

const pendingRemoval = new Set<string>();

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
  if (pendingRemoval.has(userId) || !canUseBiometricUnlock()) {
    return null;
  }
  try {
    return await SecureStore.getItemAsync(storageKey(userId), BIOMETRIC_OPTIONS);
  } catch {
    return null;
  }
}

/** Delete both entries independently so a failed key deletion cannot leave unlock enabled. */
async function removeBiometricEntries(userId: string): Promise<boolean> {
  const key = storageKey(userId);
  const results = await Promise.allSettled([
    SecureStore.deleteItemAsync(key, BIOMETRIC_OPTIONS),
    SecureStore.deleteItemAsync(key + ".enabled"),
  ]);
  return results.every((result) => result.status === "fulfilled");
}

export async function hasBiometricVaultKey(userId: string): Promise<boolean> {
  if (!canUseBiometricUnlock()) return false;
  await pendingWrite;
  // Only inspect the non-secret flag here. Reading the key prompts for biometrics.
  const flag = await SecureStore.getItemAsync(storageKey(userId) + ".enabled");
  if (pendingRemoval.has(userId) || flag === "revoked") {
    await forgetBiometricKey(userId);
    return false;
  }
  return flag === "true";
}

export function storeBiometricKey(userId: string, encodedKey: string): Promise<boolean> {
  const result = pendingWrite
    .then(async () => {
      if (pendingRemoval.has(userId) || !(await saveBiometricVaultKey(userId, encodedKey)))
        return false;
      await SecureStore.setItemAsync(storageKey(userId) + ".enabled", "true");
      return true;
    })
    .catch(() => false);
  pendingWrite = result.then(() => undefined);
  return result;
}

export function forgetBiometricKey(userId: string): Promise<void> {
  if (Platform.OS === "web") return Promise.resolve();
  pendingRemoval.add(userId);
  pendingWrite = pendingWrite.then(async () => {
    // Retry a transient SecureStore failure before deferring to the next login.
    for (let attempt = 0; attempt < 2; attempt++) {
      if (await removeBiometricEntries(userId)) {
        pendingRemoval.delete(userId);
        return;
      }
    }
    console.warn("Biometric cleanup failed. Unlock disabled until cleanup succeeds.");
    try {
      await SecureStore.setItemAsync(storageKey(userId) + ".enabled", "revoked");
    } catch {
      console.warn("Could not persist biometric revocation. Retrying in this session.");
    }
  });
  return pendingWrite;
}
