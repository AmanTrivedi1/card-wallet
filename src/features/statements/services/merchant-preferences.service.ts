import { z } from "zod";
import {
  APP_CATEGORIES,
  MERCHANT_PREFERENCES_PAYLOAD_VERSION,
} from "@/features/statements/statements.constants";
import type { MerchantPreferences } from "@/features/statements/utils/categories";
import { decryptText, encryptText } from "@/features/vault/security/vault-crypto";
import type { EncryptedData } from "@/features/vault/vault.types";
import { supabase } from "@/lib/supabase";

type PreferencesRecord = {
  encrypted_payload: string;
  payload_nonce: string;
  revision: number;
};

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
    .maybeSingle<PreferencesRecord>();

  if (error) {
    throw error;
  }
  return data
    ? {
        encrypted: { ciphertext: data.encrypted_payload, nonce: data.payload_nonce },
        revision: data.revision,
      }
    : null;
}

export async function writeMerchantPreferences(
  row: EncryptedMerchantPreferencesRow,
  previous: Pick<SavedMerchantPreferences, "revision"> | null,
): Promise<"saved" | "stale"> {
  if (!previous) {
    const { error } = await supabase.from("merchant_preferences").insert(row);
    if (error) {
      if ((error as { code?: string }).code === UNIQUE_VIOLATION) {
        return "stale";
      }
      throw error;
    }
    return "saved";
  }

  const { data, error } = await supabase
    .from("merchant_preferences")
    .update({ ...row, revision: previous.revision + 1 })
    .eq("user_id", row.user_id)
    .eq("revision", previous.revision)
    .select("revision")
    .maybeSingle<Pick<PreferencesRecord, "revision">>();

  if (error) {
    throw error;
  }
  return data ? "saved" : "stale";
}
