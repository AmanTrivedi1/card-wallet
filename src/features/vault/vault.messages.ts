import { MIN_PASSPHRASE_LENGTH } from "./vault.constants";

export const VAULT_VALIDATION_MESSAGES = {
  passphraseRequired: "Enter your vault passphrase.",
  passphraseTooShort: `Use at least ${MIN_PASSPHRASE_LENGTH} characters.`,
  passphraseMismatch: "The passphrases don't match.",
} as const;

export const VAULT_ERROR_MESSAGES = {
  wrongPassphrase: "That passphrase isn't right. Try again.",
  loadFailed: "We couldn't open your vault. Check your connection and try again.",
  createFailed: "We couldn't create your vault. Check your connection and try again.",
  biometricFailed: "Fingerprint unlock didn't work. Use your passphrase instead.",
} as const;
