import type { EncryptedData, KdfParams, VaultRecord } from "@/features/vault/vault.types";
import { supabase } from "@/lib/supabase";

/*
 * Reads and writes the signed-in user's row in `vaults`. Only wrapped
 * (encrypted) key material passes through here. Row Level Security limits
 * every query to the user's own row.
 */

type VaultRow = {
  user_id: string;
  kdf: string;
  kdf_params: KdfParams;
  wrapped_vault_key: string;
  wrapped_vault_key_nonce: string;
  recovery_wrapped_vault_key: string;
  recovery_wrapped_vault_key_nonce: string;
  key_version: number;
};

function toRecord(row: VaultRow): VaultRecord {
  return {
    userId: row.user_id,
    kdf: row.kdf,
    kdfParams: row.kdf_params,
    wrappedVaultKey: { ciphertext: row.wrapped_vault_key, nonce: row.wrapped_vault_key_nonce },
    recoveryWrappedVaultKey: {
      ciphertext: row.recovery_wrapped_vault_key,
      nonce: row.recovery_wrapped_vault_key_nonce,
    },
    keyVersion: row.key_version,
  };
}

/** The user's vault, or null if they haven't set one up yet. Throws on network/database errors. */
export async function fetchVault(userId: string): Promise<VaultRecord | null> {
  const { data, error } = await supabase
    .from("vaults")
    .select(
      "user_id, kdf, kdf_params, wrapped_vault_key, wrapped_vault_key_nonce, recovery_wrapped_vault_key, recovery_wrapped_vault_key_nonce, key_version",
    )
    .eq("user_id", userId)
    .maybeSingle<VaultRow>();

  if (error) {
    throw error;
  }

  return data ? toRecord(data) : null;
}

type NewVault = {
  userId: string;
  kdf: string;
  kdfParams: KdfParams;
  wrappedVaultKey: EncryptedData;
  recoveryWrappedVaultKey: EncryptedData;
};

/** Saves a new vault row. Throws on network/database errors. */
export async function insertVault(vault: NewVault): Promise<VaultRecord> {
  const { data, error } = await supabase
    .from("vaults")
    .insert({
      user_id: vault.userId,
      kdf: vault.kdf,
      kdf_params: vault.kdfParams,
      wrapped_vault_key: vault.wrappedVaultKey.ciphertext,
      wrapped_vault_key_nonce: vault.wrappedVaultKey.nonce,
      recovery_wrapped_vault_key: vault.recoveryWrappedVaultKey.ciphertext,
      recovery_wrapped_vault_key_nonce: vault.recoveryWrappedVaultKey.nonce,
    })
    .select()
    .single<VaultRow>();

  if (error) {
    throw error;
  }

  return toRecord(data);
}

type PassphraseChange = {
  userId: string;
  kdfParams: KdfParams;
  wrappedVaultKey: EncryptedData;
};

/**
 * Replaces the passphrase-wrapped copy of the vault key (after a recovery or
 * passphrase change). The vault key itself, and the recovery copy, stay the same.
 */
export async function updateVaultPassphrase(change: PassphraseChange): Promise<VaultRecord> {
  const { data, error } = await supabase
    .from("vaults")
    .update({
      kdf_params: change.kdfParams,
      wrapped_vault_key: change.wrappedVaultKey.ciphertext,
      wrapped_vault_key_nonce: change.wrappedVaultKey.nonce,
    })
    .eq("user_id", change.userId)
    .select()
    .single<VaultRow>();

  if (error) {
    throw error;
  }

  return toRecord(data);
}
