import { z } from "zod";
import { expense } from "@/features/split/expenses/expenses.schemas";
import { currencySchema } from "@/features/split/shared/currencies";

export const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);

/** Refunds lower the amounts, so a month with only refunds is negative. */
export const spendingRow = z.object({
  ledger_id: z.uuid(),
  month: monthSchema,
  category: expense.shape.category,
  currency: currencySchema,
  total_minor: z.int(),
  paid_minor: z.int(),
  share_minor: z.int(),
});
export type SpendingRow = z.infer<typeof spendingRow>;
