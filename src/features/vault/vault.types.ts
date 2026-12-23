/** AES-256-GCM output, base64-encoded. `ciphertext` ends with the 16-byte auth tag. */
export type EncryptedData = {
  ciphertext: string;
  nonce: string;
};

export type KdfParams = {
  salt: string;
  memoryKiB: number;
  passes: number;
  parallelism: number;
};

export type VaultRecord = {
  userId: string;
  kdf: string;
  kdfParams: KdfParams;
  wrappedVaultKey: EncryptedData;
  recoveryWrappedVaultKey: EncryptedData;
  keyVersion: number;
};

export type VaultStatus = "loading" | "needs-setup" | "locked" | "unlocked" | "error";
