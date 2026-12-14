import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { AppState } from "react-native";
import { useAuth } from "@/features/auth/providers/auth-provider";
import {
  createKdfParams,
  decodeKey,
  deriveKeyFromPassphrase,
  deriveKeyFromRecoveryKey,
  encodeKey,
  generateVaultKey,
  KDF_ID,
  unwrapKey,
  VaultDecryptError,
  wrapKey,
} from "@/features/vault/security/vault-crypto";
import {
  canUseBiometricUnlock,
  deleteBiometricVaultKey,
  hasBiometricVaultKey,
  readBiometricVaultKey,
  saveBiometricVaultKey,
  setBiometricVaultKeyFlag,
} from "@/features/vault/security/vault-key-storage";
import {
  fetchVault,
  insertVault,
  updateVaultPassphrase,
} from "@/features/vault/services/vault.service";
import { AUTO_LOCK_AFTER_MS } from "@/features/vault/vault.constants";
import { VAULT_ERROR_MESSAGES } from "@/features/vault/vault.messages";
import type { VaultRecord, VaultStatus } from "@/features/vault/vault.types";
import { queryClient } from "@/lib/query-client";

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

// Not exported: read it through useVault(), which checks the provider is present.
const VaultContext = createContext<VaultContextValue | null>(null);

export function useVault(): VaultContextValue {
  const context = useContext(VaultContext);

  if (!context) {
    throw new Error("useVault must be used within a VaultProvider.");
  }

  return context;
}

type LoadedVault = {
  userId: string;
  attempt: number;
  vault: VaultRecord | null;
  hasBiometricKey: boolean;
};
type LoadState = LoadedVault | { userId: string; attempt: number; failed: true };

/**
 * Owns the vault's lock state. The vault key exists only in memory (a ref,
 * never React state or storage) while unlocked. See architecture.md §8.
 */
export function VaultProvider({ children }: PropsWithChildren) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;

  const [loadState, setLoadState] = useState<LoadState | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [unlockedUserId, setUnlockedUserId] = useState<string | null>(null);
  const vaultKeyRef = useRef<Uint8Array | null>(null);
  const previousUserIdRef = useRef<string | null>(null);

  // Status is derived: anything loaded for another user or attempt counts as loading.
  const current =
    loadState && loadState.userId === userId && loadState.attempt === loadAttempt
      ? loadState
      : null;
  const loaded = current && !("failed" in current) ? current : null;
  const vault = loaded?.vault ?? null;
  const hasBiometricKey = loaded?.hasBiometricKey ?? false;

  let status: VaultStatus;
  if (!userId || !current) {
    status = "loading";
  } else if (!loaded) {
    status = "error";
  } else if (!vault) {
    status = "needs-setup";
  } else {
    status = unlockedUserId === userId ? "unlocked" : "locked";
  }

  // Load the vault whenever the signed-in user changes (or on retry).
  useEffect(() => {
    vaultKeyRef.current = null;

    // Signed out (or switched user): forget the previous user's biometric key.
    const previousUserId = previousUserIdRef.current;
    if (previousUserId && previousUserId !== userId) {
      queryClient.clear();
      void deleteBiometricVaultKey(previousUserId);
      void setBiometricVaultKeyFlag(previousUserId, false);
    }
    previousUserIdRef.current = userId;

    if (!userId) {
      return;
    }

    let isActive = true;
    const attempt = loadAttempt;

    const load = async () => {
      try {
        const [record, biometric] = await Promise.all([
          fetchVault(userId),
          hasBiometricVaultKey(userId),
        ]);
        if (isActive) {
          setLoadState({ userId, attempt, vault: record, hasBiometricKey: biometric });
        }
      } catch {
        if (isActive) {
          setLoadState({ userId, attempt, failed: true });
        }
      }
    };

    void load();

    return () => {
      isActive = false;
    };
  }, [userId, loadAttempt]);

  // Auto-lock after the app has been in the background too long.
  useEffect(() => {
    let backgroundedAt: number | null = null;

    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "background") {
        backgroundedAt = Date.now();
      } else if (state === "active" && backgroundedAt !== null) {
        const elapsed = Date.now() - backgroundedAt;
        backgroundedAt = null;
        if (elapsed > AUTO_LOCK_AFTER_MS && vaultKeyRef.current) {
          vaultKeyRef.current = null;
          queryClient.clear();
          setUnlockedUserId(null);
        }
      }
    });

    return () => subscription.remove();
  }, []);

  const updateLoaded = (changes: Partial<LoadedVault>) => {
    setLoadState((previous) =>
      previous && !("failed" in previous) ? { ...previous, ...changes } : previous,
    );
  };

  const finishUnlock = async (vaultKey: Uint8Array, offerBiometrics: boolean) => {
    vaultKeyRef.current = vaultKey;
    setUnlockedUserId(userId);

    // After a passphrase unlock, keep a biometric copy for faster unlocks next time.
    if (offerBiometrics && userId && canUseBiometricUnlock()) {
      const saved = await saveBiometricVaultKey(userId, encodeKey(vaultKey));
      if (saved) {
        await setBiometricVaultKeyFlag(userId, true);
        updateLoaded({ hasBiometricKey: true });
      }
    }
  };

  const createVault = async (passphrase: string, recoveryKey: string): Promise<VaultResult> => {
    if (!userId) {
      return { ok: false, error: VAULT_ERROR_MESSAGES.createFailed };
    }

    try {
      const kdfParams = createKdfParams();
      const passphraseKey = await deriveKeyFromPassphrase(passphrase, kdfParams);
      const vaultKey = generateVaultKey();
      const record = await insertVault({
        userId,
        kdf: KDF_ID,
        kdfParams,
        wrappedVaultKey: wrapKey(passphraseKey, vaultKey),
        recoveryWrappedVaultKey: wrapKey(deriveKeyFromRecoveryKey(recoveryKey), vaultKey),
      });
      updateLoaded({ vault: record });
      await finishUnlock(vaultKey, true);
      return { ok: true };
    } catch {
      return { ok: false, error: VAULT_ERROR_MESSAGES.createFailed };
    }
  };

  const unlockWithPassphrase = async (passphrase: string): Promise<VaultResult> => {
    if (!vault || vault.kdf !== KDF_ID) {
      return { ok: false, error: VAULT_ERROR_MESSAGES.loadFailed };
    }

    try {
      const passphraseKey = await deriveKeyFromPassphrase(passphrase, vault.kdfParams);
      const vaultKey = unwrapKey(passphraseKey, vault.wrappedVaultKey);
      await finishUnlock(vaultKey, !hasBiometricKey);
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error:
          error instanceof VaultDecryptError
            ? VAULT_ERROR_MESSAGES.wrongPassphrase
            : VAULT_ERROR_MESSAGES.loadFailed,
      };
    }
  };

  const unlockWithBiometrics = async (): Promise<VaultResult> => {
    if (!userId) {
      return { ok: false, error: VAULT_ERROR_MESSAGES.biometricFailed };
    }

    const encodedKey = await readBiometricVaultKey(userId);
    const vaultKey = encodedKey ? decodeKey(encodedKey) : null;

    if (!vaultKey || vaultKey.length !== 32) {
      return { ok: false, error: VAULT_ERROR_MESSAGES.biometricFailed };
    }

    await finishUnlock(vaultKey, false);
    return { ok: true };
  };

  const unwrapWithRecoveryKey = (recoveryKey: string): Uint8Array => {
    if (!vault) {
      throw new Error("No vault loaded.");
    }
    return unwrapKey(deriveKeyFromRecoveryKey(recoveryKey), vault.recoveryWrappedVaultKey);
  };

  const checkRecoveryKey = (recoveryKey: string): VaultResult => {
    try {
      unwrapWithRecoveryKey(recoveryKey);
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error:
          error instanceof VaultDecryptError
            ? VAULT_ERROR_MESSAGES.wrongRecoveryKey
            : VAULT_ERROR_MESSAGES.loadFailed,
      };
    }
  };

  const resetPassphrase = async (
    recoveryKey: string,
    newPassphrase: string,
  ): Promise<VaultResult> => {
    if (!userId) {
      return { ok: false, error: VAULT_ERROR_MESSAGES.resetFailed };
    }

    let vaultKey: Uint8Array;
    try {
      vaultKey = unwrapWithRecoveryKey(recoveryKey);
    } catch {
      return { ok: false, error: VAULT_ERROR_MESSAGES.wrongRecoveryKey };
    }

    try {
      // Same vault key, new passphrase: card data never needs re-encrypting.
      const kdfParams = createKdfParams();
      const passphraseKey = await deriveKeyFromPassphrase(newPassphrase, kdfParams);
      const record = await updateVaultPassphrase({
        userId,
        kdfParams,
        wrappedVaultKey: wrapKey(passphraseKey, vaultKey),
      });
      updateLoaded({ vault: record });
      await finishUnlock(vaultKey, !hasBiometricKey);
      return { ok: true };
    } catch {
      return { ok: false, error: VAULT_ERROR_MESSAGES.resetFailed };
    }
  };

  const lock = () => {
    vaultKeyRef.current = null;
    // Drop cached server data (e.g. the card list) while locked.
    queryClient.clear();
    setUnlockedUserId(null);
  };

  const getVaultKey = () => {
    if (!vaultKeyRef.current) {
      throw new Error("The vault is locked.");
    }
    return vaultKeyRef.current;
  };

  const value: VaultContextValue = {
    status,
    canUnlockWithBiometrics: hasBiometricKey && canUseBiometricUnlock(),
    createVault,
    unlockWithPassphrase,
    unlockWithBiometrics,
    checkRecoveryKey,
    resetPassphrase,
    lock,
    retry: () => setLoadAttempt((attempt) => attempt + 1),
    getVaultKey,
  };

  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
}
