import { z } from "zod";
import { GROUP_MESSAGES as messages } from "./groups.messages";
import { currencySchema } from "@/features/split/shared/currencies";
import { contribution, entryType, expense } from "@/features/split/expenses/expenses.schemas";

export const groupType = z.enum(["trip", "home", "couple", "other"]);
const name = z.string().trim().min(1, messages.invalidName).max(60, messages.invalidName);
const date = z.iso
  .date(messages.invalidDate)
  .refine((value) => !value.startsWith("0000"), messages.invalidDate);

export const groupFormSchema = z
  .object({
    name,
    type: groupType,
    start: z.string(),
    end: z.string(),
  })
  .superRefine(({ type, start, end }, ctx) => {
    if (type !== "trip" || (!start && !end)) return;
    for (const [field, value] of Object.entries({ start, end })) {
      if (!date.safeParse(value).success) {
        ctx.addIssue({
          code: "custom",
          path: [field],
          message: value ? messages.invalidDate : messages.incomplete,
        });
      }
    }
    if (start && end && end < start) {
      ctx.addIssue({ code: "custom", path: ["end"], message: messages.range });
    }
  });

export type GroupFormValues = z.infer<typeof groupFormSchema>;
export type GroupType = GroupFormValues["type"];

export type Group = GroupFormValues & { id: string; revision: number; isDeleted: boolean };

export const groupRowSchema = z
  .object({
    id: z.uuid(),
    archived_at: z.string().nullable(),
    revision: z.number().int().positive(),
    name,
    group_type: groupType,
    start_date: date.nullable(),
    end_date: date.nullable(),
  })
  .transform((row, ctx): Group => {
    const start = row.start_date ?? "";
    const end = row.end_date ?? "";
    if (!!start !== !!end || start > end || (start && row.group_type !== "trip")) {
      ctx.addIssue({ code: "custom", message: messages.invalidDate });
      return z.NEVER;
    }
    return {
      id: row.id,
      isDeleted: row.archived_at !== null,
      revision: row.revision,
      name: row.name,
      type: row.group_type,
      start,
      end,
    };
  });

export const ledgerExpenseSchema = expense
  .pick({
    id: true,
    title: true,
    type: true,
    occurred_on: true,
    category: true,
    total_minor: true,
    currency: true,
    split_expense_payers: true,
  })
  .extend({
    created_at: z.iso.datetime({ offset: true }),
    split_expense_shares: contribution.array(),
  });
export type LedgerExpense = z.infer<typeof ledgerExpenseSchema>;
export type LedgerCursor = Pick<LedgerExpense, "id" | "occurred_on" | "created_at">;

export const eventSchema = z.object({
  id: z.uuid(),
  actor_id: z.uuid().nullable(),
  actor_alias: z.string().nullable(),
  expense_id: z.uuid().nullish(),
  settlement_id: z.uuid().nullish(),
  subject_id: z.uuid().nullish(),
  subject_alias: z.string().nullish(),
  split_expenses: z
    .object({
      title: z.string(),
      total_minor: z.number().int().positive(),
      currency: currencySchema,
      type: entryType,
    })
    .nullish(),
  event_type: z.enum([
    "created",
    "edited",
    "invited",
    "revoked",
    "joined",
    "declined",
    "expense_added",
    "expense_edited",
    "expense_deleted",
    "expense_restored",
    "refund_added",
    "payment_recorded",
    "payment_reversed",
    "default_changed",
    "simplified",
    "restored",
    "comment_added",
    "member_left",
    "member_removed",
    "group_deleted",
    "group_restored",
    "repeat_set",
    "repeat_stopped",
    "bill_added",
  ]),
  created_at: z.iso.datetime({ offset: true }),
  revision: z.number().int().positive(),
  split_ledgers: z.object({ name }),
});
export type GroupEvent = z.infer<typeof eventSchema>;
