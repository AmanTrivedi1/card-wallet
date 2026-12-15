import { MIN_PASSPHRASE_LENGTH } from "./vault.constants";

export const VAULT_VALIDATION_MESSAGES = {
  passphraseRequired: "Enter your vault passphrase.",
  passphraseTooShort: `Use at least ${MIN_PASSPHRASE_LENGTH} characters.`,
  passphraseMismatch: "The passphrases don't match.",
  recoveryKeyRequired: "Enter your recovery key.",
  recoveryKeyInvalid: "A recovery key has 32 letters and numbers, like ABCD-EFGH-….",
} as const;

export const VAULT_ERROR_MESSAGES = {
  copyFailed: "Could not copy the recovery key. Try again.",
  wrongPassphrase: "That passphrase isn't right. Try again.",
  loadFailed: "We couldn't open your vault. Check your connection and try again.",
  createFailed: "We couldn't create your vault. Check your connection and try again.",
  biometricFailed: "Fingerprint unlock didn't work. Use your passphrase instead.",
  wrongRecoveryKey: "That recovery key doesn't match this vault. Check it and try again.",
  resetFailed: "We couldn't save your new passphrase. Check your connection and try again.",
} as const;
