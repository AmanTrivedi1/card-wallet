/** AES-256-GCM output, base64-encoded. `ciphertext` ends with the 16-byte auth tag. */
export type EncryptedData = {
  ciphertext: string;
  nonce: string;
};

/** Argon2id parameters stored in `vaults.kdf_params`. */
export type KdfParams = {
  /** Random per-user salt, base64. */
  salt: string;
  memoryKiB: number;
  passes: number;
  parallelism: number;
};

/** A row of the `vaults` table, in app (camelCase) form. */
export type VaultRecord = {
  userId: string;
  kdf: string;
  kdfParams: KdfParams;
  wrappedVaultKey: EncryptedData;
  recoveryWrappedVaultKey: EncryptedData;
  keyVersion: number;
};

/**
 * Where the vault stands for the signed-in user:
 * - `loading`: reading the vault row.
 * - `needs-setup`: no vault yet; the user must create a passphrase.
 * - `locked`: vault exists; the key is not in memory.
 * - `unlocked`: the vault key is in memory and card data can be decrypted.
 * - `error`: the vault row could not be read (e.g. offline).
 */
export type VaultStatus = "loading" | "needs-setup" | "locked" | "unlocked" | "error";
