import { z } from "zod";
import { CARD_PAYLOAD_VERSION } from "@/features/cards/cards.constants";
import type {
  CardColor,
  CardNetwork,
  CardSecrets,
  CardType,
  PaymentCard,
  PaymentCardInput,
} from "@/features/cards/cards.types";
import { detectNetwork, getLastFour } from "@/features/cards/utils/card-number";
import { decryptText, encryptText } from "@/features/vault/security/vault-crypto";
import type { EncryptedData } from "@/features/vault/vault.types";
import { supabase } from "@/lib/supabase";

/*
 * Reads and writes `payment_cards`. Card secrets are encrypted with the vault
 * key before they leave this module and decrypted only on request. Row Level
 * Security limits every query to the user's own cards. See architecture.md §7.
 */

type CardRow = {
  id: string;
  card_type: CardType;
  issuer_name: string;
  card_name: string | null;
  network: CardNetwork;
  last_four: string;
  color: CardColor;
  due_day: number | null;
  reminder_enabled: boolean;
  reminder_days_before: number;
  encrypted_payload: string;
  payload_nonce: string;
  key_version: number;
  schema_version: number;
  created_at: string;
  updated_at: string;
};

const CARD_COLUMNS =
  "id, card_type, issuer_name, card_name, network, last_four, color, due_day, reminder_enabled, reminder_days_before, encrypted_payload, payload_nonce, key_version, schema_version, created_at, updated_at";

/** Vault key version used to encrypt new payloads. Only version 1 exists so far. */
const CURRENT_KEY_VERSION = 1;

const secretsPayloadSchema = z.object({
  v: z.literal(CARD_PAYLOAD_VERSION),
  number: z.string(),
  cvv: z.string(),
  expiryMonth: z.number(),
  expiryYear: z.number(),
  nameOnCard: z.string(),
});

function toCard(row: CardRow): PaymentCard {
  return {
    id: row.id,
    cardType: row.card_type,
    issuerName: row.issuer_name,
    cardName: row.card_name,
    network: row.network,
    lastFour: row.last_four,
    color: row.color,
    dueDay: row.due_day,
    reminderEnabled: row.reminder_enabled,
    reminderDaysBefore: row.reminder_days_before,
    encryptedSecrets: { ciphertext: row.encrypted_payload, nonce: row.payload_nonce },
    keyVersion: row.key_version,
    schemaVersion: row.schema_version,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// ─── Encryption ──────────────────────────────────────────────────────────────

export function encryptCardSecrets(vaultKey: Uint8Array, secrets: CardSecrets): EncryptedData {
  return encryptText(vaultKey, JSON.stringify({ v: CARD_PAYLOAD_VERSION, ...secrets }));
}

/** Decrypts a card's secrets. Throws VaultDecryptError for a wrong key or tampered data. */
export function decryptCardSecrets(
  vaultKey: Uint8Array,
  card: Pick<PaymentCard, "encryptedSecrets">,
): CardSecrets {
  const payload = secretsPayloadSchema.parse(
    JSON.parse(decryptText(vaultKey, card.encryptedSecrets)),
  );
  return {
    number: payload.number,
    cvv: payload.cvv,
    expiryMonth: payload.expiryMonth,
    expiryYear: payload.expiryYear,
    nameOnCard: payload.nameOnCard,
  };
}

/** The database row for a card: readable metadata plus the encrypted secrets. */
export function toCardRow(input: PaymentCardInput, vaultKey: Uint8Array, userId: string) {
  const encrypted = encryptCardSecrets(vaultKey, input.secrets);
  return {
    user_id: userId,
    card_type: input.cardType,
    issuer_name: input.issuerName,
    card_name: input.cardName,
    network: detectNetwork(input.secrets.number),
    last_four: getLastFour(input.secrets.number),
    color: input.color,
    due_day: input.cardType === "credit" ? input.dueDay : null,
    reminder_enabled: input.reminderEnabled,
    reminder_days_before: input.reminderDaysBefore,
    encrypted_payload: encrypted.ciphertext,
    payload_nonce: encrypted.nonce,
    key_version: CURRENT_KEY_VERSION,
    schema_version: CARD_PAYLOAD_VERSION,
  };
}

// ─── Queries ─────────────────────────────────────────────────────────────────

/** The signed-in user's cards, oldest first. Throws on network/database errors. */
export async function fetchCards(userId: string): Promise<PaymentCard[]> {
  const { data, error } = await supabase
    .from("payment_cards")
    .select(CARD_COLUMNS)
    .eq("user_id", userId)
    .order("created_at", { ascending: true })
    .returns<CardRow[]>();

  if (error) {
    throw error;
  }

  return data.map(toCard);
}

export type EncryptedCardRow = ReturnType<typeof toCardRow>;

/** Saving again with the same ID updates that card instead of adding another. */
export async function createCard(cardId: string, row: EncryptedCardRow): Promise<PaymentCard> {
  const { data, error } = await supabase
    .from("payment_cards")
    .upsert({ id: cardId, ...row })
    .select(CARD_COLUMNS)
    .single<CardRow>();

  if (error) {
    throw error;
  }

  return toCard(data);
}

export async function updateCard(cardId: string, row: EncryptedCardRow): Promise<PaymentCard> {
  const { data, error } = await supabase
    .from("payment_cards")
    .update(row)
    .eq("user_id", row.user_id)
    .eq("id", cardId)
    .select(CARD_COLUMNS)
    .single<CardRow>();

  if (error) {
    throw error;
  }

  return toCard(data);
}

export async function deleteCard(cardId: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from("payment_cards")
    .delete()
    .eq("user_id", userId)
    .eq("id", cardId);

  if (error) {
    throw error;
  }
}
