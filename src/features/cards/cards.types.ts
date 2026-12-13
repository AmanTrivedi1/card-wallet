import type { EncryptedData } from "@/features/vault/vault.types";
import type { CARD_COLORS, CARD_NETWORKS, CARD_TYPES } from "./cards.constants";

export type CardNetwork = (typeof CARD_NETWORKS)[number];
export type CardType = (typeof CARD_TYPES)[number];
export type CardColor = (typeof CARD_COLORS)[number];

export type BinInfo = {
  issuerName: string | null;
  cardType: CardType | null;
  cardLevel: string | null;
  network: CardNetwork | null;
  country: string | null;
};

/** The sensitive part of a card. Exists decrypted only in memory, only while needed. */
export type CardSecrets = {
  number: string;
  cvv: string;
  expiryMonth: number;
  expiryYear: number;
  nameOnCard: string;
};

/** A saved card as loaded from Supabase. Secrets stay encrypted. */
export type PaymentCard = {
  id: string;
  cardType: CardType;
  issuerName: string;
  cardName: string | null;
  network: CardNetwork;
  lastFour: string;
  color: CardColor;
  dueDay: number | null;
  reminderEnabled: boolean;
  reminderDaysBefore: number;
  encryptedSecrets: EncryptedData;
  keyVersion: number;
  schemaVersion: number;
  createdAt: string;
  updatedAt: string;
};

/** Everything needed to create or update a card. Network and last four come from the number. */
export type PaymentCardInput = {
  cardType: CardType;
  issuerName: string;
  cardName: string | null;
  color: CardColor;
  dueDay: number | null;
  reminderEnabled: boolean;
  reminderDaysBefore: number;
  secrets: CardSecrets;
};
