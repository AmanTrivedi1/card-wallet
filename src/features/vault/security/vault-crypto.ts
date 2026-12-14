import QuickCrypto from "react-native-quick-crypto";
import type { EncryptedData, KdfParams } from "@/features/vault/vault.types";

/*
 * The vault's cryptography, built only on reviewed primitives from
 * react-native-quick-crypto (native OpenSSL; Node's crypto in tests):
 *
 * - Argon2id turns the user's passphrase into a key-encryption key (KEK).
 * - AES-256-GCM encrypts data and "wraps" (encrypts) the random vault key.
 * - HKDF-SHA256 turns the high-entropy recovery key into a second KEK.
 *
 * See docs/architecture/architecture.md §8.1. Never add homemade crypto here.
 */

const { Buffer } = QuickCrypto;

export const KDF_ID = "argon2id-v1";

/** Argon2id cost: 64 MiB memory, 3 passes (above OWASP's minimum for mobile). */
export const DEFAULT_KDF_COST = { memoryKiB: 65_536, passes: 3, parallelism: 1 } as const;

const KEY_BYTES = 32; // AES-256
const NONCE_BYTES = 12; // GCM standard nonce size
const TAG_BYTES = 16; // GCM auth tag
const SALT_BYTES = 16;
const RECOVERY_KEY_BYTES = 20; // 160 bits → 32 base32 characters
const RECOVERY_INFO = "card-wallet recovery key v1";
const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

/** Thrown when data can't be decrypted: wrong key or tampered data. */
export class VaultDecryptError extends Error {
  constructor() {
    super("The vault data could not be decrypted.");
    this.name = "VaultDecryptError";
  }
}

function toBase64(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("base64");
}

function fromBase64(value: string): Uint8Array {
  return new Uint8Array(Buffer.from(value, "base64"));
}

function randomBytes(size: number): Uint8Array {
  return new Uint8Array(QuickCrypto.randomBytes(size));
}

// ─── Keys ────────────────────────────────────────────────────────────────────

/** A new random 256-bit vault key. Generated once per user at vault setup. */
export function generateVaultKey(): Uint8Array {
  return randomBytes(KEY_BYTES);
}

/** Fresh KDF parameters (with a new random salt) for a new vault or passphrase. */
export function createKdfParams(): KdfParams {
  return { salt: toBase64(randomBytes(SALT_BYTES)), ...DEFAULT_KDF_COST };
}

/** Derives the key-encryption key from the passphrase with Argon2id. Runs off the JS thread. */
export function deriveKeyFromPassphrase(
  passphrase: string,
  params: KdfParams,
): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    QuickCrypto.argon2(
      "argon2id",
      {
        message: Buffer.from(passphrase.normalize("NFKC"), "utf8"),
        nonce: Buffer.from(params.salt, "base64"),
        memory: params.memoryKiB,
        passes: params.passes,
        parallelism: params.parallelism,
        tagLength: KEY_BYTES,
      },
      (error, key) => (error ? reject(error) : resolve(new Uint8Array(key))),
    );
  });
}

// ─── Recovery key ────────────────────────────────────────────────────────────

/** A random recovery key shown once to the user, e.g. "ABCD-EFGH-…" (8 groups of 4). */
export function generateRecoveryKey(): string {
  const bytes = randomBytes(RECOVERY_KEY_BYTES);
  let bits = "";
  for (const byte of bytes) {
    bits += byte.toString(2).padStart(8, "0");
  }
  let encoded = "";
  for (let i = 0; i < bits.length; i += 5) {
    encoded += BASE32_ALPHABET[parseInt(bits.slice(i, i + 5), 2)];
  }
  return encoded.match(/.{4}/g)!.join("-");
}

/** Accepts the recovery key with or without dashes, spaces or lowercase letters. */
export function normalizeRecoveryKey(recoveryKey: string): string {
  return recoveryKey.toUpperCase().replace(/[^A-Z2-7]/g, "");
}

/** True when the input has the shape of a recovery key (32 base32 characters). */
export function isRecoveryKeyFormat(recoveryKey: string): boolean {
  return normalizeRecoveryKey(recoveryKey).length === (RECOVERY_KEY_BYTES * 8) / 5;
}

/** Derives the recovery key-encryption key. The recovery key is random, so HKDF is enough. */
export function deriveKeyFromRecoveryKey(recoveryKey: string): Uint8Array {
  const material = Buffer.from(normalizeRecoveryKey(recoveryKey), "utf8");
  return new Uint8Array(
    QuickCrypto.hkdfSync("sha256", material, Buffer.alloc(0), RECOVERY_INFO, KEY_BYTES),
  );
}

// ─── Encryption ──────────────────────────────────────────────────────────────

/** Encrypts bytes with AES-256-GCM and a fresh random nonce. */
export function encrypt(key: Uint8Array, plaintext: Uint8Array): EncryptedData {
  const nonce = randomBytes(NONCE_BYTES);
  const cipher = QuickCrypto.createCipheriv("aes-256-gcm", Buffer.from(key), Buffer.from(nonce));
  const encrypted = Buffer.concat([
    cipher.update(Buffer.from(plaintext)),
    cipher.final(),
    cipher.getAuthTag(),
  ]);
  return { ciphertext: toBase64(encrypted), nonce: toBase64(nonce) };
}

/** Decrypts AES-256-GCM data. Throws VaultDecryptError for a wrong key or tampered data. */
export function decrypt(key: Uint8Array, data: EncryptedData): Uint8Array {
  try {
    const encrypted = Buffer.from(data.ciphertext, "base64");
    if (encrypted.length < TAG_BYTES) {
      throw new VaultDecryptError();
    }
    const tag = encrypted.subarray(encrypted.length - TAG_BYTES);
    const body = encrypted.subarray(0, encrypted.length - TAG_BYTES);
    const decipher = QuickCrypto.createDecipheriv(
      "aes-256-gcm",
      Buffer.from(key),
      Buffer.from(data.nonce, "base64"),
    );
    decipher.setAuthTag(tag);
    return new Uint8Array(Buffer.concat([decipher.update(body), decipher.final()]));
  } catch {
    throw new VaultDecryptError();
  }
}

/** Encrypts a UTF-8 string (e.g. a JSON card payload). */
export function encryptText(key: Uint8Array, text: string): EncryptedData {
  return encrypt(key, new Uint8Array(Buffer.from(text, "utf8")));
}

/** Decrypts to a UTF-8 string. */
export function decryptText(key: Uint8Array, data: EncryptedData): string {
  return Buffer.from(decrypt(key, data)).toString("utf8");
}

/** Encrypts ("wraps") the vault key with a key-encryption key. */
export function wrapKey(keyEncryptionKey: Uint8Array, vaultKey: Uint8Array): EncryptedData {
  return encrypt(keyEncryptionKey, vaultKey);
}

/** Decrypts ("unwraps") the vault key. Throws VaultDecryptError for a wrong passphrase. */
export function unwrapKey(keyEncryptionKey: Uint8Array, wrapped: EncryptedData): Uint8Array {
  const vaultKey = decrypt(keyEncryptionKey, wrapped);
  if (vaultKey.length !== KEY_BYTES) {
    throw new VaultDecryptError();
  }
  return vaultKey;
}

/** Base64 helpers for storing the vault key in SecureStore. */
export const encodeKey = toBase64;
export const decodeKey = fromBase64;
