import { z } from "zod";
import { currencySchema } from "@/features/split/shared/currencies";
import { entryType, expense } from "@/features/split/expenses/expenses.schemas";

const debt = z.object({ from: z.uuid(), to: z.uuid(), amount: z.int().positive() });
const ledger = z.object({
  id: z.uuid(),
  name: z.string(),
  kind: z.enum(["group", "direct"]),
  revision: z.int().positive(),
  currency: currencySchema,
  available: z.boolean(),
  expense_count: z.int().nonnegative(),
  simplify_debts: z.boolean(),
  members: z.array(z.object({ id: z.uuid(), name: z.string(), net: z.int() })).min(1),
  debts: z.array(debt),
});

export const balancesSchema = ledger.array();
export const historySchema = z.array(
  z.object({
    id: z.uuid(),
    title: z.string(),
    type: entryType,
    group_name: z.string().nullable(),
    occurred_on: z.iso.date(),
    currency: currencySchema,
    total_minor: z.int().positive(),
    category: expense.shape.category,
    payer_count: z.int().positive(),
    /** The only payer, or one of them. Null after that account is deleted. */
    payer_id: z.uuid().nullable(),
    payer_name: z.string().nullable(),
    /** What this entry left between the two people. Positive when the friend owes the user. */
    debt_minor: z.int(),
  }),
);

export type Ledger = z.infer<typeof ledger>;
export type Debt = z.infer<typeof debt>;
export type FriendExpense = z.infer<typeof historySchema>[number];
export type HistoryCursor = Pick<FriendExpense, "occurred_on" | "id">;
