import QuickCrypto from "react-native-quick-crypto";
import type { KdfParams } from "@/features/vault/vault.types";
import {
  createKdfParams,
  decrypt,
  decryptText,
  deriveKeyFromPassphrase,
  deriveKeyFromRecoveryKey,
  deriveSubkey,
  encrypt,
  encryptText,
  generateRecoveryKey,
  generateVaultKey,
  isRecoveryKeyFormat,
  keyedHash,
  normalizeRecoveryKey,
  unwrapKey,
  VaultDecryptError,
  wrapKey,
} from "@/features/vault/security/vault-crypto";

const { Buffer } = QuickCrypto;

// Low Argon2 cost keeps tests fast; production uses DEFAULT_KDF_COST.
const fastParams = (): KdfParams => ({ ...createKdfParams(), memoryKiB: 64, passes: 1 });

describe("encrypt / decrypt", () => {
  it("round-trips text", () => {
    const key = generateVaultKey();
    const data = encryptText(key, '{"number":"4111111111111111","cvv":"123"}');

    expect(decryptText(key, data)).toBe('{"number":"4111111111111111","cvv":"123"}');
    expect(data.ciphertext).not.toContain("4111");
  });

  it("uses a fresh nonce every time", () => {
    const key = generateVaultKey();
    const first = encryptText(key, "same text");
    const second = encryptText(key, "same text");

    expect(first.nonce).not.toBe(second.nonce);
    expect(first.ciphertext).not.toBe(second.ciphertext);
  });

  it("rejects the wrong key", () => {
    const data = encryptText(generateVaultKey(), "secret");

    expect(() => decryptText(generateVaultKey(), data)).toThrow(VaultDecryptError);
  });

  it("rejects tampered data", () => {
    const key = generateVaultKey();
    const data = encrypt(key, new Uint8Array([1, 2, 3, 4, 5]));
    const bytes = Buffer.from(data.ciphertext, "base64");
    bytes[0] ^= 0xff;

    expect(() => decrypt(key, { ...data, ciphertext: bytes.toString("base64") })).toThrow(
      VaultDecryptError,
    );
  });

  it("rejects garbage input", () => {
    expect(() => decrypt(generateVaultKey(), { ciphertext: "AAAA", nonce: "AAAA" })).toThrow(
      VaultDecryptError,
    );
  });
});

describe("passphrase key wrapping", () => {
  it("unwraps the vault key with the same passphrase", async () => {
    const params = fastParams();
    const vaultKey = generateVaultKey();
    const wrapped = wrapKey(
      await deriveKeyFromPassphrase("correct horse battery", params),
      vaultKey,
    );

    const unwrapped = unwrapKey(
      await deriveKeyFromPassphrase("correct horse battery", params),
      wrapped,
    );

    expect(unwrapped).toEqual(vaultKey);
  });

  it("fails with the wrong passphrase", async () => {
    const params = fastParams();
    const wrapped = wrapKey(
      await deriveKeyFromPassphrase("right passphrase", params),
      generateVaultKey(),
    );
    const wrongKey = await deriveKeyFromPassphrase("wrong passphrase", params);

    expect(() => unwrapKey(wrongKey, wrapped)).toThrow(VaultDecryptError);
  });

  it("derives different keys for different salts", async () => {
    const a = await deriveKeyFromPassphrase("same passphrase", fastParams());
    const b = await deriveKeyFromPassphrase("same passphrase", fastParams());

    expect(a).not.toEqual(b);
  });
});

describe("recovery key", () => {
  it("looks like 8 groups of 4 base32 characters", () => {
    expect(generateRecoveryKey()).toMatch(/^([A-Z2-7]{4}-){7}[A-Z2-7]{4}$/);
  });

  it("is accepted with spaces, lowercase or missing dashes", () => {
    const key = generateRecoveryKey();
    const messy = ` ${key.toLowerCase().replace(/-/g, " ")} `;

    expect(normalizeRecoveryKey(messy)).toBe(normalizeRecoveryKey(key));
    expect(isRecoveryKeyFormat(messy)).toBe(true);
    expect(isRecoveryKeyFormat("ABCD-EFGH")).toBe(false);
  });

  it("unwraps the vault key, and a different recovery key does not", () => {
    const recoveryKey = generateRecoveryKey();
    const vaultKey = generateVaultKey();
    const wrapped = wrapKey(deriveKeyFromRecoveryKey(recoveryKey), vaultKey);

    expect(unwrapKey(deriveKeyFromRecoveryKey(recoveryKey.toLowerCase()), wrapped)).toEqual(
      vaultKey,
    );
    expect(() => unwrapKey(deriveKeyFromRecoveryKey(generateRecoveryKey()), wrapped)).toThrow(
      VaultDecryptError,
    );
  });
});

describe("passphrase reset with the recovery key", () => {
  it("lets the new passphrase in, keeps the old one out, and keeps the recovery key working", async () => {
    const vaultKey = generateVaultKey();
    const recoveryKey = generateRecoveryKey();
    const oldParams = fastParams();
    const recoveryWrapped = wrapKey(deriveKeyFromRecoveryKey(recoveryKey), vaultKey);
    const oldWrapped = wrapKey(
      await deriveKeyFromPassphrase("old passphrase", oldParams),
      vaultKey,
    );

    // Reset: unwrap with the recovery key, re-wrap with a new passphrase and salt.
    const recovered = unwrapKey(deriveKeyFromRecoveryKey(recoveryKey), recoveryWrapped);
    const newParams = fastParams();
    const newWrapped = wrapKey(
      await deriveKeyFromPassphrase("brand new passphrase", newParams),
      recovered,
    );

    expect(
      unwrapKey(await deriveKeyFromPassphrase("brand new passphrase", newParams), newWrapped),
    ).toEqual(vaultKey);
    const oldKeyWithNewSalt = await deriveKeyFromPassphrase("old passphrase", newParams);
    expect(() => unwrapKey(oldKeyWithNewSalt, newWrapped)).toThrow(VaultDecryptError);
    expect(unwrapKey(deriveKeyFromRecoveryKey(recoveryKey), recoveryWrapped)).toEqual(vaultKey);
    // Data encrypted before the reset is still readable: the vault key didn't change.
    const before = encryptText(vaultKey, "card data");
    expect(decryptText(recovered, before)).toBe("card data");
    expect(oldWrapped.ciphertext).not.toBe(newWrapped.ciphertext);
  });
});

describe("sub-keys and keyed hashes", () => {
  it("derives distinct, repeatable keys per purpose", () => {
    const vaultKey = generateVaultKey();

    expect(deriveSubkey(vaultKey, "purpose a")).toEqual(deriveSubkey(vaultKey, "purpose a"));
    expect(deriveSubkey(vaultKey, "purpose a")).not.toEqual(deriveSubkey(vaultKey, "purpose b"));
    expect(deriveSubkey(vaultKey, "purpose a")).not.toEqual(vaultKey);
  });

  it("hashes text only reproducibly under the same key", () => {
    const key = generateVaultKey();

    expect(keyedHash(key, "text")).toBe(keyedHash(key, "text"));
    expect(keyedHash(generateVaultKey(), "text")).not.toBe(keyedHash(key, "text"));
  });
});
