/** Minimum vault passphrase length. Longer than a login password: it guards card secrets. */
export const MIN_PASSPHRASE_LENGTH = 12;

/** Lock the vault when the app has been in the background longer than this. */
export const AUTO_LOCK_AFTER_MS = 5 * 60 * 1000;
