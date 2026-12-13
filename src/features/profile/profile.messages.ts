import { AUTO_LOCK_AFTER_MS } from "@/features/vault/vault.constants";

/** Copy for the Profile tab (designs 12 and 13). */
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
  version: (version: string) => `Card Wallet v${version}`,
} as const;
