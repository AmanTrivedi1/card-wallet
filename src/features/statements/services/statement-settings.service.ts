import { z } from "zod";
import {
  MAX_STATEMENT_PASSWORD_LENGTH,
  STATEMENT_SETTINGS_PAYLOAD_VERSION,
} from "@/features/statements/statements.constants";
import { decryptText, encryptText } from "@/features/vault/security/vault-crypto";
import type { EncryptedData } from "@/features/vault/vault.types";
import { supabase } from "@/lib/supabase";

type SettingsRecord = {
  card_id: string;
  encrypted_payload: string;
  payload_nonce: string;
};

const CURRENT_KEY_VERSION = 1;

const payloadSchema = z.object({
  v: z.literal(STATEMENT_SETTINGS_PAYLOAD_VERSION),
  password: z.string().min(1).max(MAX_STATEMENT_PASSWORD_LENGTH),
});

export function toStatementSettingsRow(
  vaultKey: Uint8Array,
  userId: string,
  cardId: string,
  password: string,
) {
  const encrypted = encryptText(
    vaultKey,
    JSON.stringify({ v: STATEMENT_SETTINGS_PAYLOAD_VERSION, password }),
  );
  return {
    card_id: cardId,
    user_id: userId,
    encrypted_payload: encrypted.ciphertext,
    payload_nonce: encrypted.nonce,
    key_version: CURRENT_KEY_VERSION,
    schema_version: STATEMENT_SETTINGS_PAYLOAD_VERSION,
  };
}

export type EncryptedStatementSettingsRow = ReturnType<typeof toStatementSettingsRow>;

export function decryptStatementPassword(vaultKey: Uint8Array, encrypted: EncryptedData): string {
  return payloadSchema.parse(JSON.parse(decryptText(vaultKey, encrypted))).password;
}

export async function fetchSavedPassword(
  userId: string,
  cardId: string,
): Promise<EncryptedData | null> {
  const { data, error } = await supabase
    .from("card_statement_settings")
    .select("card_id, encrypted_payload, payload_nonce")
    .eq("user_id", userId)
    .eq("card_id", cardId)
    .maybeSingle<SettingsRecord>();

  if (error) {
    throw error;
  }
  return data ? { ciphertext: data.encrypted_payload, nonce: data.payload_nonce } : null;
}

export async function saveStatementSettings(row: EncryptedStatementSettingsRow): Promise<void> {
  const { error } = await supabase.from("card_statement_settings").upsert(row);
  if (error) {
    throw error;
  }
}

export async function deleteStatementSettings(userId: string, cardId: string): Promise<void> {
  const { error } = await supabase
    .from("card_statement_settings")
    .delete()
    .eq("user_id", userId)
    .eq("card_id", cardId);

  if (error) {
    throw error;
  }
}
