import { z } from "zod";
import { EXPENSE_MESSAGES as messages } from "./expenses.messages";
import { parsePaise } from "@/features/split/expenses/utils/payments";

export const expenseFormSchema = z.object({
  title: z.string().trim().min(1, messages.invalidTitle).max(120),
  amount: z.string().refine((value) => (parsePaise(value) ?? 0) > 0, messages.invalidAmount),
  date: z.iso
    .date(messages.invalidDate)
    .refine((value) => !value.startsWith("0000"), messages.invalidDate),
  note: z.string().trim().max(500),
});
export type ExpenseFormValues = z.infer<typeof expenseFormSchema>;
