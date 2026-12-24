import { z } from "zod";
import { supabase } from "@/lib/supabase";
import type { EncryptedData, KdfParams, VaultRecord } from "@/features/vault/vault.types";

/*
 * Reads and writes the signed-in user's row in `vaults`. Only wrapped
 * (encrypted) key material passes through here. Row Level Security limits
 * every query to the user's own row.
 */

const vaultRowSchema = z.object({
  user_id: z.string(),
  kdf: z.string(),
  kdf_params: z.object({
    salt: z.string(),
    memoryKiB: z.number().int(),
    passes: z.number().int(),
    parallelism: z.number().int(),
  }),
  wrapped_vault_key: z.string(),
  wrapped_vault_key_nonce: z.string(),
  recovery_wrapped_vault_key: z.string(),
  recovery_wrapped_vault_key_nonce: z.string(),
  key_version: z.number().int(),
});

function toRecord(data: unknown): VaultRecord {
  const row = vaultRowSchema.parse(data);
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

export async function fetchVault(userId: string): Promise<VaultRecord | null> {
  const { data, error } = await supabase
    .from("vaults")
    .select(
      "user_id, kdf, kdf_params, wrapped_vault_key, wrapped_vault_key_nonce, recovery_wrapped_vault_key, recovery_wrapped_vault_key_nonce, key_version",
    )
    .eq("user_id", userId)
    .retry(true)
    .maybeSingle();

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
    .single();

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
    .single();

  if (error) {
    throw error;
  }

  return toRecord(data);
}
