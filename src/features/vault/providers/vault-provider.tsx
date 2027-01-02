import { AppState } from "react-native";
import { queryClient } from "@/lib/query-client";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { VAULT_ERROR_MESSAGES } from "@/features/vault/vault.messages";
import { createVaultSession } from "@/features/vault/security/vault-session";
import type { VaultRecord, VaultStatus } from "@/features/vault/vault.types";
import {
  fetchVault,
  insertVault,
  updateVaultPassphrase,
} from "@/features/vault/services/vault.service";
import {
  VaultContext,
  type VaultContextValue,
  type VaultResult,
} from "@/features/vault/hooks/use-vault";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import {
  canUseBiometricUnlock,
  forgetBiometricKey,
  hasBiometricVaultKey,
  readBiometricVaultKey,
  storeBiometricKey,
} from "@/features/vault/security/vault-key-storage";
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

type LoadedVault = {
  token: symbol;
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
  const sessionRef = useRef<ReturnType<typeof createVaultSession> | null>(null);
  const getVaultSession = useCallback(() => {
    sessionRef.current ??= createVaultSession();
    return sessionRef.current;
  }, []);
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

  // Reset before the new account's screens can access the previous session.
  useLayoutEffect(() => {
    const previous = previousUserIdRef.current;
    previousUserIdRef.current = userId;
    if (previous && previous !== userId) {
      queryClient.clear();
      void forgetBiometricKey(previous);
      setLoadState(null);
      setLoadAttempt(0);
      setUnlockedUserId(null);
    }
    const activeSession = getVaultSession();
    return () => {
      activeSession.reset();
    };
  }, [userId, getVaultSession]);

  useEffect(() => {
    if (!userId) return;
    const token = getVaultSession().reset();
    let isActive = true;
    const attempt = loadAttempt;

    const load = async () => {
      try {
        const [record, biometric] = await Promise.all([
          fetchVault(userId),
          hasBiometricVaultKey(userId),
        ]);
        if (isActive) {
          setLoadState({ token, userId, attempt, vault: record, hasBiometricKey: biometric });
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
  }, [userId, loadAttempt, getVaultSession]);

  const lock = useCallback(() => {
    const token = getVaultSession().reset();
    setLoadState((previous) =>
      previous && !("failed" in previous) ? { ...previous, token } : previous,
    );
    setUnlockedUserId(null);
    queryClient.clear();
  }, [getVaultSession]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (getVaultSession().shouldLock(state)) lock();
    });
    return () => subscription.remove();
  }, [lock, getVaultSession]);

  const updateLoaded = (changes: Partial<LoadedVault>) => {
    setLoadState((previous) =>
      previous && !("failed" in previous) && previous.token === loaded?.token
        ? { ...previous, ...changes }
        : previous,
    );
  };

  const finishUnlock = async (
    vaultKey: Uint8Array,
    offerBiometrics: boolean,
    record?: VaultRecord,
  ): Promise<VaultResult> => {
    if (!userId || !loaded || !getVaultSession().unlock(loaded.token, vaultKey)) {
      return { ok: false, error: VAULT_ERROR_MESSAGES.loadFailed };
    }
    if (record) updateLoaded({ vault: record });
    setUnlockedUserId(userId);
    if (offerBiometrics) {
      const saved = await storeBiometricKey(userId, encodeKey(vaultKey));
      if (saved) {
        updateLoaded({ hasBiometricKey: true });
      }
    }
    return { ok: true };
  };

  const createVault = async (passphrase: string, recoveryKey: string): Promise<VaultResult> => {
    if (!userId) {
      return { ok: false, error: VAULT_ERROR_MESSAGES.createFailed };
    }

    try {
      const kdfParams = createKdfParams();
      const passphraseKey = await deriveKeyFromPassphrase(passphrase, kdfParams);
      if (!loaded || !getVaultSession().isCurrent(loaded.token)) {
        return { ok: false, error: VAULT_ERROR_MESSAGES.createFailed };
      }
      const vaultKey = generateVaultKey();
      const recoveryWrappingKey = deriveKeyFromRecoveryKey(recoveryKey);
      const record = await insertVault({
        userId,
        kdf: KDF_ID,
        kdfParams,
        wrappedVaultKey: wrapKey(passphraseKey, vaultKey),
        recoveryWrappedVaultKey: wrapKey(recoveryWrappingKey, vaultKey),
      }).catch(() => null);
      if (record) return await finishUnlock(vaultKey, true, record);

      // An earlier attempt may have been saved without an answer. Finish that vault instead.
      const saved = await fetchVault(userId);
      if (!saved) return { ok: false, error: VAULT_ERROR_MESSAGES.createFailed };
      const savedKey = unwrapKey(recoveryWrappingKey, saved.recoveryWrappedVaultKey);
      const updated = await updateVaultPassphrase({
        userId,
        kdfParams,
        wrappedVaultKey: wrapKey(passphraseKey, savedKey),
      });
      return await finishUnlock(savedKey, true, updated);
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
      return await finishUnlock(vaultKey, !hasBiometricKey);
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
    if (!userId || !hasBiometricKey) {
      return { ok: false, error: VAULT_ERROR_MESSAGES.biometricFailed };
    }

    try {
      const encodedKey = await readBiometricVaultKey(userId);
      const vaultKey = encodedKey ? decodeKey(encodedKey) : null;

      if (!vaultKey || vaultKey.length !== 32) {
        return { ok: false, error: VAULT_ERROR_MESSAGES.biometricFailed };
      }

      return await finishUnlock(vaultKey, false);
    } catch {
      return { ok: false, error: VAULT_ERROR_MESSAGES.biometricFailed };
    }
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
      if (!loaded || !getVaultSession().isCurrent(loaded.token)) {
        vaultKey.fill(0);
        return { ok: false, error: VAULT_ERROR_MESSAGES.resetFailed };
      }
      const record = await updateVaultPassphrase({
        userId,
        kdfParams,
        wrappedVaultKey: wrapKey(passphraseKey, vaultKey),
      });
      return await finishUnlock(vaultKey, !hasBiometricKey, record);
    } catch {
      return { ok: false, error: VAULT_ERROR_MESSAGES.resetFailed };
    }
  };

  // Loading again discards the key, so an open vault must be locked too.
  const retry = () => {
    lock();
    setLoadAttempt((attempt) => attempt + 1);
  };

  const getVaultKey = () => getVaultSession().getKey(loaded?.token);

  const value: VaultContextValue = {
    status,
    canUnlockWithBiometrics: hasBiometricKey && canUseBiometricUnlock(),
    createVault,
    unlockWithPassphrase,
    unlockWithBiometrics,
    checkRecoveryKey,
    resetPassphrase,
    lock,
    retry,
    getVaultKey,
  };

  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
}
