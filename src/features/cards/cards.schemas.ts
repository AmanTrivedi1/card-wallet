import { z } from "zod";
import { CARD_VALIDATION_MESSAGES } from "./cards.messages";
import { findBankDesign } from "@/features/cards/utils/card-design";
import type { CardSecrets, PaymentCard, PaymentCardInput } from "./cards.types";
import { formatExpiry, isExpired, parseExpiry } from "@/features/cards/utils/card-expiry";
import {
  getCvvLength,
  isValidCardNumber,
  normalizeCardNumber,
} from "@/features/cards/utils/card-number";
import {
  CARD_TYPES,
  MAX_CARD_NAME_LENGTH,
  MAX_ISSUER_NAME_LENGTH,
  MAX_NAME_ON_CARD_LENGTH,
  MAX_REMINDER_DAYS_BEFORE,
} from "./cards.constants";

export const cardFormSchema = z
  .object({
    cardType: z.enum(CARD_TYPES),
    number: z
      .string()
      .transform(normalizeCardNumber)
      .pipe(
        z
          .string()
          .min(1, CARD_VALIDATION_MESSAGES.numberRequired)
          .refine(isValidCardNumber, CARD_VALIDATION_MESSAGES.numberInvalid),
      ),
    nameOnCard: z
      .string()
      .trim()
      .toUpperCase()
      .max(MAX_NAME_ON_CARD_LENGTH, CARD_VALIDATION_MESSAGES.nameOnCardTooLong),
    expiry: z
      .string()
      .trim()
      .min(1, CARD_VALIDATION_MESSAGES.expiryRequired)
      .refine((value) => parseExpiry(value) !== null, CARD_VALIDATION_MESSAGES.expiryInvalid)
      .refine((value) => {
        const expiry = parseExpiry(value);
        return !expiry || !isExpired(expiry.month, expiry.year);
      }, CARD_VALIDATION_MESSAGES.expiryPast),
    cvv: z.string().trim().min(1, CARD_VALIDATION_MESSAGES.cvvRequired),
    issuerName: z
      .string()
      .trim()
      .min(1, CARD_VALIDATION_MESSAGES.issuerRequired)
      .max(MAX_ISSUER_NAME_LENGTH, CARD_VALIDATION_MESSAGES.issuerTooLong),
    cardName: z.string().trim().max(MAX_CARD_NAME_LENGTH),
    design: z.string().nullable(),
    dueDay: z.string().trim(),
    reminderEnabled: z.boolean(),
    reminderDaysBefore: z.number().int().min(0).max(MAX_REMINDER_DAYS_BEFORE),
  })
  .superRefine((values, context) => {
    const cvvLength = getCvvLength(values.number);
    if (!new RegExp(`^\\d{${cvvLength}}$`).test(values.cvv)) {
      context.addIssue({
        code: "custom",
        path: ["cvv"],
        message: CARD_VALIDATION_MESSAGES.cvvInvalid(cvvLength),
      });
    }

    if (values.cardType === "credit" && values.dueDay) {
      const day = Number(values.dueDay);
      if (!Number.isInteger(day) || day < 1 || day > 31) {
        context.addIssue({
          code: "custom",
          path: ["dueDay"],
          message: CARD_VALIDATION_MESSAGES.dueDayInvalid,
        });
      }
    }
  });

export type CardFormValues = z.input<typeof cardFormSchema>;
export type ParsedCardForm = z.output<typeof cardFormSchema>;

export function toPaymentCardInput(values: ParsedCardForm): PaymentCardInput {
  const expiry = parseExpiry(values.expiry)!;
  const isCredit = values.cardType === "credit";
  const dueDay = isCredit && values.dueDay ? Number(values.dueDay) : null;

  return {
    cardType: values.cardType,
    issuerName: values.issuerName,
    cardName: values.cardName || null,
    design: findBankDesign(values.issuerName, values.design)?.id ?? null,
    dueDay,
    reminderEnabled: dueDay !== null && values.reminderEnabled,
    reminderDaysBefore: values.reminderDaysBefore,
    secrets: {
      number: values.number,
      cvv: values.cvv,
      expiryMonth: expiry.month,
      expiryYear: expiry.year,
      nameOnCard: values.nameOnCard,
    },
  };
}

export function toCardFormValues(card: PaymentCard, secrets: CardSecrets): CardFormValues {
  return {
    cardType: card.cardType,
    number: secrets.number,
    nameOnCard: secrets.nameOnCard,
    expiry: formatExpiry(secrets.expiryMonth, secrets.expiryYear),
    cvv: secrets.cvv,
    issuerName: card.issuerName,
    cardName: card.cardName ?? "",
    design: card.design,
    dueDay: card.dueDay === null ? "" : String(card.dueDay),
    reminderEnabled: card.dueDay === null ? true : card.reminderEnabled,
    reminderDaysBefore: card.reminderDaysBefore,
  };
}
