import { z } from "zod";
import { supabase } from "@/lib/supabase";
import type { EncryptedData } from "@/features/vault/vault.types";
import { detectNetwork, getLastFour } from "@/features/cards/utils/card-number";
import type { CardSecrets, PaymentCard, PaymentCardInput } from "@/features/cards/cards.types";
import {
  decryptText,
  encryptText,
  VaultDecryptError,
} from "@/features/vault/security/vault-crypto";
import {
  CARD_COLORS,
  CARD_NETWORKS,
  CARD_PAYLOAD_VERSION,
  CARD_TYPES,
} from "@/features/cards/cards.constants";

/*
 * Reads and writes `payment_cards`. Card secrets are encrypted with the vault
 * key before they leave this module and decrypted only on request. Row Level
 * Security limits every query to the user's own cards. See architecture.md §7.
 */

const cardRowSchema = z.object({
  id: z.string(),
  card_type: z.enum(CARD_TYPES),
  issuer_name: z.string(),
  card_name: z.string().nullable(),
  network: z.enum(CARD_NETWORKS),
  last_four: z.string(),
  color: z.enum(CARD_COLORS),
  due_day: z.number().int().nullable(),
  reminder_enabled: z.boolean(),
  reminder_days_before: z.number().int(),
  paid_due_date: z.string().nullable(),
  encrypted_payload: z.string(),
  payload_nonce: z.string(),
  key_version: z.number().int(),
  schema_version: z.number().int(),
  created_at: z.string(),
  updated_at: z.string(),
});

const CARD_COLUMNS =
  "id, card_type, issuer_name, card_name, network, last_four, color, due_day, reminder_enabled, reminder_days_before, paid_due_date, encrypted_payload, payload_nonce, key_version, schema_version, created_at, updated_at";

const CURRENT_KEY_VERSION = 1;

const secretsPayloadSchema = z.object({
  v: z.literal(CARD_PAYLOAD_VERSION),
  cardId: z.string().optional(),
  number: z.string(),
  cvv: z.string(),
  expiryMonth: z.number(),
  expiryYear: z.number(),
  nameOnCard: z.string(),
});

function toCard(data: unknown): PaymentCard {
  const row = cardRowSchema.parse(data);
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
    paidDueDate: row.paid_due_date,
    encryptedSecrets: { ciphertext: row.encrypted_payload, nonce: row.payload_nonce },
    keyVersion: row.key_version,
    schemaVersion: row.schema_version,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function encryptCardSecrets(
  vaultKey: Uint8Array,
  cardId: string,
  secrets: CardSecrets,
): EncryptedData {
  return encryptText(vaultKey, JSON.stringify({ v: CARD_PAYLOAD_VERSION, cardId, ...secrets }));
}

export function decryptCardSecrets(
  vaultKey: Uint8Array,
  card: Pick<PaymentCard, "id" | "encryptedSecrets">,
): CardSecrets {
  const payload = secretsPayloadSchema.parse(
    JSON.parse(decryptText(vaultKey, card.encryptedSecrets)),
  );
  if (payload.cardId && payload.cardId !== card.id) throw new VaultDecryptError();
  return {
    number: payload.number,
    cvv: payload.cvv,
    expiryMonth: payload.expiryMonth,
    expiryYear: payload.expiryYear,
    nameOnCard: payload.nameOnCard,
  };
}

export function toCardRow(
  input: PaymentCardInput,
  vaultKey: Uint8Array,
  userId: string,
  cardId: string,
) {
  const encrypted = encryptCardSecrets(vaultKey, cardId, input.secrets);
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

export async function fetchCards(userId: string): Promise<PaymentCard[]> {
  const { data, error } = await supabase
    .from("payment_cards")
    .select(CARD_COLUMNS)
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  return data.map(toCard);
}

export type EncryptedCardRow = ReturnType<typeof toCardRow>;

export async function createCard(cardId: string, row: EncryptedCardRow): Promise<PaymentCard> {
  const { data, error } = await supabase
    .from("payment_cards")
    .upsert({ id: cardId, ...row })
    .select(CARD_COLUMNS)
    .single();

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
    .single();

  if (error) {
    throw error;
  }

  return toCard(data);
}

export async function setPaidDueDate(
  cardId: string,
  userId: string,
  paidDueDate: string | null,
): Promise<void> {
  const { error } = await supabase
    .from("payment_cards")
    .update({ paid_due_date: paidDueDate })
    .eq("user_id", userId)
    .eq("id", cardId)
    .select("id")
    .single();

  if (error) {
    throw error;
  }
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
