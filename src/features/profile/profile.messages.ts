import { AUTO_LOCK_AFTER_MS } from "@/features/vault/vault.constants";

export const PROFILE_MESSAGES = {
  security: "Security",
  lockVault: "Lock vault now",
  autoLock: "Auto-lock",
  autoLockValue: `After ${Math.round(AUTO_LOCK_AFTER_MS / 60_000)} min`,
  logOut: "Log out",
  logOutTitleStart: "log out of ",
  logOutTitleAccent: "card wallet",
  logOutTitleEnd: "?",
  logOutBody:
    "Your cards stay encrypted. You'll need your password and vault passphrase to open them again.",
  stayLoggedIn: "Stay logged in",
  appName: "Card Wallet",
  localUpdate: "Update · Local development",
  bundledUpdate: "Update · Bundled with app",
  unavailableUpdate: "Update · Unavailable",
  update: (shortId: string) => `Update · ${shortId}`,
  copyUpdateHint: "Long press to copy the full update ID",
  updateCopied: "Update ID copied",
  updateCopyFailed: "Couldn’t copy update ID",
} as const;
