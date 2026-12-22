import { z } from "zod";
import { FREQUENCIES } from "@/features/split/recurring/recurring.constants";
import { currencySchema, type Currency } from "@/features/split/shared/currencies";
import { parseAmount } from "@/features/split/shared/money";
import { EXPENSE_MESSAGES as messages } from "./expenses.messages";

export const expenseFormSchema = z
  .object({
    title: z.string().trim().min(1, messages.invalidTitle).max(120),
    amount: z.string(),
    currency: currencySchema,
    date: z.iso
      .date(messages.invalidDate)
      .refine((value) => !value.startsWith("0000"), messages.invalidDate),
    note: z.string().trim().max(500),
  })
  .refine(({ amount, currency }) => (parseAmount(amount, currency) ?? 0) > 0, {
    path: ["amount"],
    message: messages.invalidAmount,
  });
export type ExpenseFormValues = z.infer<typeof expenseFormSchema>;

export function refundFormSchema(limit: number, currency: Currency) {
  return z.object({
    amount: z
      .string()
      .refine((value) => (parseAmount(value, currency, limit) ?? 0) > 0, messages.badRefund),
  });
}
export type RefundFormValues = z.infer<ReturnType<typeof refundFormSchema>>;

const method = z.enum(["equal", "exact", "percent", "shares", "adjust"]);
const category = z.enum([
  "dining",
  "groceries",
  "transport",
  "accommodation",
  "shopping",
  "entertainment",
  "utilities",
  "other",
]);
/** `split_expenses` holds only the newest expense, for its currency. */
export const settings = z.object({
  revision: z.number().int().positive(),
  kind: z.enum(["group", "direct"]),
  default_split: z
    .object({
      method: z.enum(["equal", "percent", "shares"]),
      values: z.record(z.uuid(), z.string()),
    })
    .nullable(),
  split_expenses: z.object({ currency: currencySchema }).array(),
});
export const contribution = z.object({
  id: z.uuid(),
  member_id: z.uuid().nullable(),
  amount_minor: z.number().int().nonnegative(),
});
const frequency = z.enum(FREQUENCIES);
export const repeat = z.object({ frequency, next_on: z.iso.date() });
export const entryType = z.enum(["purchase", "iou", "refund"]);
export const expense = z.object({
  id: z.uuid(),
  ledger_id: z.uuid(),
  title: z.string(),
  category,
  note: z.string(),
  currency: currencySchema,
  occurred_on: z.iso.date(),
  total_minor: z.number().int().positive(),
  method,
  type: entryType,
  revision: z.number().int().positive(),
  deleted_at: z.string().nullable(),
  original_expense_id: z.uuid().nullable(),
  /** Only the latest bill of a repeating series has one. */
  split_recurring: repeat.nullable(),
  split_expense_payers: contribution.array(),
  split_expense_shares: contribution
    .extend({ allocation_input: z.number().int().nonnegative() })
    .array(),
  split_ledgers: z.object({
    name: z.string(),
    kind: z.enum(["group", "direct"]),
    archived_at: z.string().nullable(),
  }),
});
export const refund = expense
  .pick({ id: true, total_minor: true, occurred_on: true })
  .extend({ split_expense_shares: contribution.array() });

const flag = z.literal(true);
const pair = <T extends z.ZodType>(value: T) => z.tuple([value, value]);
export const historyEvent = z.object({
  id: z.uuid(),
  actor_id: z.uuid().nullable(),
  actor_alias: z.string().nullable(),
  event_type: z.enum([
    "expense_added",
    "expense_edited",
    "expense_deleted",
    "expense_restored",
    "refund_added",
    "repeat_set",
    "repeat_stopped",
    "bill_added",
  ]),
  revision: z.number().int().positive(),
  created_at: z.iso.datetime({ offset: true }),
  changes: z
    .object({
      title: pair(z.string()),
      total: pair(z.number().int().positive()),
      currency: pair(currencySchema),
      date: pair(z.iso.date()),
      category: pair(category),
      method: pair(method),
      note: flag,
      payers: flag,
      shares: flag,
    })
    .partial()
    .nullable(),
});

export const comment = z.object({
  id: z.uuid(),
  author_id: z.uuid().nullable(),
  author_alias: z.string().nullable(),
  body: z.string(),
  created_at: z.iso.datetime({ offset: true }),
});
export const commentFormSchema = z.object({
  body: z.string().trim().min(1, messages.emptyComment).max(500, messages.longComment),
});

export type Comment = z.infer<typeof comment>;
export type CommentCursor = Pick<Comment, "id" | "created_at">;
export type CommentFormValues = z.infer<typeof commentFormSchema>;
export type Frequency = z.infer<typeof frequency>;
export type Expense = z.infer<typeof expense>;
export type Refund = z.infer<typeof refund>;
export type EntryType = z.infer<typeof entryType>;
export type HistoryEvent = z.infer<typeof historyEvent>;
export type Settings = z.infer<typeof settings>;
