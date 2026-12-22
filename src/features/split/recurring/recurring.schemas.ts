import { z } from "zod";
import { expense, repeat } from "@/features/split/expenses/expenses.schemas";

export const recurringBill = repeat.extend({
  expense_id: z.uuid(),
  anchor_on: z.iso.date(),
  split_expenses: expense
    .pick({ title: true, total_minor: true, currency: true, category: true })
    .extend({
      split_expense_payers: z.object({ member_id: z.uuid().nullable() }).array(),
      split_expense_shares: z.object({ member_id: z.uuid().nullable() }).array(),
    }),
  split_ledgers: z.object({ name: z.string(), kind: z.enum(["group", "direct"]) }),
});

export type RecurringBill = z.infer<typeof recurringBill> & { isMine: boolean };
