import { z } from "zod";
import { parseAmount } from "@/features/split/shared/money";
import { SETTLEMENT_MESSAGES as messages } from "./settlements.messages";
import { currencySchema, type Currency } from "@/features/split/shared/currencies";

export const scopeSchema = z.object({
  groupId: z.uuid().optional(),
  friendId: z.uuid().optional(),
});
export type Scope = z.infer<typeof scopeSchema>;
export const targetSchema = z.object({
  ledgerId: z.uuid(),
  friendId: z.uuid(),
  currency: currencySchema,
});
export const methodSchema = z.enum(["cash", "bank", "app"]);
export type Method = z.infer<typeof methodSchema>;

export function paymentForm(max: number, currency: Currency) {
  return z.object({
    amount: z
      .string()
      .transform((value) => parseAmount(value, currency, max) ?? 0)
      .pipe(z.int().positive(messages.invalid)),
    method: methodSchema,
  });
}
export type PaymentForm = z.input<ReturnType<typeof paymentForm>>;
export type ReviewedPayment = z.output<ReturnType<typeof paymentForm>>;
export const receiptSchema = z.object({
  id: z.uuid(),
  group_name: z.string().nullable(),
  sender_id: z.uuid().nullable(),
  recipient_id: z.uuid().nullable(),
  sender: z.string().nullable(),
  recipient: z.string().nullable(),
  amount_minor: z.int().positive(),
  currency: currencySchema,
  method: methodSchema,
  status: z.enum(["confirmed", "reversed"]),
  created_at: z.iso.datetime({ offset: true }),
});
export type Receipt = z.infer<typeof receiptSchema>;
export type Target = z.infer<typeof targetSchema>;
export type Cursor = Pick<Receipt, "id" | "created_at">;
