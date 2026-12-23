import { createContext, useContext } from "react";
import type { VaultStatus } from "@/features/vault/vault.types";

export type VaultResult = { ok: true } | { ok: false; error: string };

export type VaultContextValue = {
  status: VaultStatus;
  canUnlockWithBiometrics: boolean;
  createVault: (passphrase: string, recoveryKey: string) => Promise<VaultResult>;
  unlockWithPassphrase: (passphrase: string) => Promise<VaultResult>;
  unlockWithBiometrics: () => Promise<VaultResult>;
  checkRecoveryKey: (recoveryKey: string) => VaultResult;
  resetPassphrase: (recoveryKey: string, newPassphrase: string) => Promise<VaultResult>;
  lock: () => void;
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
