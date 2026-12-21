import { z } from "zod";
import { parsePaise } from "@/features/split/expenses/utils/payments";
import { EXPENSE_MESSAGES as messages } from "./expenses.messages";

export const expenseFormSchema = z.object({
  title: z.string().trim().min(1, messages.invalidTitle).max(120),
  amount: z.string().refine((value) => (parsePaise(value) ?? 0) > 0, messages.invalidAmount),
  date: z.iso
    .date(messages.invalidDate)
    .refine((value) => !value.startsWith("0000"), messages.invalidDate),
  note: z.string().trim().max(500),
});
export type ExpenseFormValues = z.infer<typeof expenseFormSchema>;

const method = z.enum(["equal", "exact", "percent", "shares", "adjust"]);
export const settings = z.object({
  revision: z.number().int().positive(),
  kind: z.enum(["group", "direct"]),
  creator_id: z.uuid().nullable(),
  default_split: z
    .object({
      method: z.enum(["equal", "percent", "shares"]),
      values: z.record(z.uuid(), z.string()),
    })
    .nullable(),
});
const contribution = z.object({
  id: z.uuid(),
  member_id: z.uuid().nullable(),
  amount_minor: z.number().int().nonnegative(),
});
export const expense = z.object({
  id: z.uuid(),
  ledger_id: z.uuid(),
  title: z.string(),
  category: z.enum([
    "dining",
    "groceries",
    "transport",
    "accommodation",
    "shopping",
    "entertainment",
    "utilities",
    "other",
  ]),
  note: z.string(),
  currency: z.literal("INR"),
  occurred_on: z.iso.date(),
  total_minor: z.number().int().positive(),
  method,
  type: z.enum(["purchase", "iou"]),
  split_expense_payers: contribution.array(),
  split_expense_shares: contribution.array(),
});
export type Settings = z.infer<typeof settings>;
