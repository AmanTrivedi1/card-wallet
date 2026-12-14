import { createContext, useContext } from "react";
import type { VaultStatus } from "@/features/vault/vault.types";

export type VaultResult = { ok: true } | { ok: false; error: string };

export type VaultContextValue = {
  status: VaultStatus;
  /** True when a fingerprint/face unlock is set up on this phone. */
  canUnlockWithBiometrics: boolean;
  /** Creates the vault (first time only) and unlocks it. */
  createVault: (passphrase: string, recoveryKey: string) => Promise<VaultResult>;
  unlockWithPassphrase: (passphrase: string) => Promise<VaultResult>;
  unlockWithBiometrics: () => Promise<VaultResult>;
  /** Checks that a recovery key opens this vault, without unlocking it. */
  checkRecoveryKey: (recoveryKey: string) => VaultResult;
  /** Unlocks with the recovery key and replaces the passphrase. */
  resetPassphrase: (recoveryKey: string, newPassphrase: string) => Promise<VaultResult>;
  lock: () => void;
  /** Reloads the vault after a loading error. */
  retry: () => void;
  /** The vault key, for encrypting/decrypting card data. Throws when locked. */
  getVaultKey: () => Uint8Array;
};

export const VaultContext = createContext<VaultContextValue | null>(null);

export function useVault(): VaultContextValue {
  const context = useContext(VaultContext);

  if (!context) {
    throw new Error("useVault must be used within a VaultProvider.");
  }

  return context;
}
