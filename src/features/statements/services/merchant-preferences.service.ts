import { z } from "zod";
import { supabase } from "@/lib/supabase";
import type { EncryptedData } from "@/features/vault/vault.types";
import type { MerchantPreferences } from "@/features/statements/utils/categories";
import { decryptText, encryptText } from "@/features/vault/security/vault-crypto";
import {
  APP_CATEGORIES,
  MERCHANT_PREFERENCES_PAYLOAD_VERSION,
} from "@/features/statements/statements.constants";

const revisionSchema = z.object({ revision: z.number().int() });
const preferencesRecordSchema = revisionSchema.extend({
  encrypted_payload: z.string(),
  payload_nonce: z.string(),
});

export type SavedMerchantPreferences = {
  encrypted: EncryptedData;
  revision: number;
};

const CURRENT_KEY_VERSION = 1;
const UNIQUE_VIOLATION = "23505";

const payloadSchema = z.object({
  v: z.literal(MERCHANT_PREFERENCES_PAYLOAD_VERSION),
  merchants: z.record(z.string().min(1), z.enum(APP_CATEGORIES)),
});

export function toMerchantPreferencesRow(
  vaultKey: Uint8Array,
  userId: string,
  merchants: MerchantPreferences,
) {
  const encrypted = encryptText(
    vaultKey,
    JSON.stringify({ v: MERCHANT_PREFERENCES_PAYLOAD_VERSION, merchants }),
  );
  return {
    user_id: userId,
    encrypted_payload: encrypted.ciphertext,
    payload_nonce: encrypted.nonce,
    key_version: CURRENT_KEY_VERSION,
    schema_version: MERCHANT_PREFERENCES_PAYLOAD_VERSION,
  };
}

export type EncryptedMerchantPreferencesRow = ReturnType<typeof toMerchantPreferencesRow>;

export function decryptMerchantPreferences(
  vaultKey: Uint8Array,
  saved: SavedMerchantPreferences,
): MerchantPreferences {
  return payloadSchema.parse(JSON.parse(decryptText(vaultKey, saved.encrypted))).merchants;
}

export async function fetchMerchantPreferences(
  userId: string,
): Promise<SavedMerchantPreferences | null> {
  const { data, error } = await supabase
    .from("merchant_preferences")
    .select("encrypted_payload, payload_nonce, revision")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }
  if (!data) {
    return null;
  }
  const record = preferencesRecordSchema.parse(data);
  return {
    encrypted: { ciphertext: record.encrypted_payload, nonce: record.payload_nonce },
    revision: record.revision,
  };
}

export type PreferencesWriteResult = { ok: true } | { ok: false; error: "stale" };

export async function writeMerchantPreferences(
  row: EncryptedMerchantPreferencesRow,
  previous: Pick<SavedMerchantPreferences, "revision"> | null,
): Promise<PreferencesWriteResult> {
  if (!previous) {
    const { error } = await supabase.from("merchant_preferences").insert(row);
    if (error) {
      if ((error as { code?: string }).code === UNIQUE_VIOLATION) {
        return { ok: false, error: "stale" };
      }
      throw error;
    }
    return { ok: true };
  }

  const { data, error } = await supabase
    .from("merchant_preferences")
    .update({ ...row, revision: previous.revision + 1 })
    .eq("user_id", row.user_id)
    .eq("revision", previous.revision)
    .select("revision")
    .maybeSingle();

  if (error) {
    throw error;
  }
  return data ? { ok: true } : { ok: false, error: "stale" };
}
