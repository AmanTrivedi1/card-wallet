import { z } from "zod";
import { expense } from "@/features/split/expenses/expenses.schemas";
import { ledgerExpenseSchema } from "@/features/split/groups/groups.schemas";
import { currencySchema } from "@/features/split/shared/currencies";
import { monthSchema } from "@/features/split/spending/spending.schemas";

export const DIRECT = "direct";

export const searchParams = z.object({
  month: monthSchema.nullable().catch(null),
  category: expense.shape.category.nullable().catch(null),
  group: z
    .union([z.uuid(), z.literal(DIRECT)])
    .nullable()
    .catch(null),
  currency: currencySchema.nullable().catch(null),
});

export type SearchFilters = z.infer<typeof searchParams> & {
  payer: string | null;
  minimum: number | null;
};

export const foundExpense = ledgerExpenseSchema.extend({
  split_ledgers: expense.shape.split_ledgers.pick({ name: true, kind: true }),
});
export type FoundExpense = z.infer<typeof foundExpense>;
