import type { EncryptedData } from "@/features/vault/vault.types";
import type { CARD_NETWORKS, CARD_TYPES } from "./cards.constants";

export type CardNetwork = (typeof CARD_NETWORKS)[number];
export type CardType = (typeof CARD_TYPES)[number];

export type CardDesign = {
  id: string;
  name: string;
  isUpright?: boolean;
  hasCornerLogo?: boolean;
  hasLightBackground?: boolean;
};

export type BankDesigns = {
  bank: string;
  designs: readonly CardDesign[];
};

export type ScannedCard = {
  number: string;
  expiry?: string;
  nameOnCard?: string;
};

export type BinInfo = {
  issuerName: string | null;
  cardType: CardType | null;
  cardLevel: string | null;
  network: CardNetwork | null;
  country: string | null;
};

export type CardSecrets = {
  number: string;
  cvv: string;
  expiryMonth: number;
  expiryYear: number;
  nameOnCard: string;
};

export type PaymentCard = {
  id: string;
  cardType: CardType;
  issuerName: string;
  cardName: string | null;
  network: CardNetwork;
  lastFour: string;
  design: string | null;
  dueDay: number | null;
  reminderEnabled: boolean;
  reminderDaysBefore: number;
  paidDueDate: string | null;
  encryptedSecrets: EncryptedData;
  keyVersion: number;
  schemaVersion: number;
  createdAt: string;
  updatedAt: string;
};

export type PaymentCardInput = {
  cardType: CardType;
  issuerName: string;
  cardName: string | null;
  design: string | null;
  dueDay: number | null;
  reminderEnabled: boolean;
  reminderDaysBefore: number;
  secrets: CardSecrets;
};
