import { z } from "zod";
import { entryType } from "@/features/split/expenses/expenses.schemas";

const currency = z.string().regex(/^[A-Z]{3}$/);
const debt = z.object({ from: z.uuid(), to: z.uuid(), amount: z.int().positive() });
const ledger = z.object({
  id: z.uuid(),
  name: z.string(),
  kind: z.enum(["group", "direct"]),
  revision: z.int().positive(),
  currency,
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
    currency,
    total_minor: z.int().positive(),
  }),
);

export type Ledger = z.infer<typeof ledger>;
export type Debt = z.infer<typeof debt>;
export type HistoryCursor = Pick<z.infer<typeof historySchema>[number], "occurred_on" | "id">;
