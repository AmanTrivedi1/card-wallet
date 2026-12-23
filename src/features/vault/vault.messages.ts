import { MIN_PASSPHRASE_LENGTH } from "./vault.constants";

export const VAULT_VALIDATION_MESSAGES = {
  passphraseRequired: "Enter your vault passphrase.",
  passphraseTooShort: `Use at least ${MIN_PASSPHRASE_LENGTH} characters.`,
  passphraseMismatch: "The passphrases don’t match.",
  recoveryKeyRequired: "Enter your recovery key.",
  recoveryKeyInvalid: "A recovery key has 32 letters and numbers, like ABCD-EFGH-….",
} as const;

export const VAULT_ERROR_MESSAGES = {
  copyFailed: "Couldn’t copy the recovery key. Try again.",
  wrongPassphrase: "That passphrase isn’t right. Try again.",
  loadFailed: "Couldn’t open your vault. Check your connection and try again.",
  createFailed: "Couldn’t create your vault. Check your connection and try again.",
  biometricFailed: "Fingerprint unlock didn’t work. Use your passphrase instead.",
  wrongRecoveryKey: "That recovery key doesn’t match this vault. Check it and try again.",
  resetFailed: "Couldn’t save your new passphrase. Check your connection and try again.",
} as const;
