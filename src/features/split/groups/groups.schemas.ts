import { z } from "zod";
import { GROUP_MESSAGES as messages } from "./groups.messages";

const groupType = z.enum(["trip", "home", "couple", "other"]);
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

export type Group = GroupFormValues & { id: string; revision: number };

export const groupRowSchema = z
  .object({
    id: z.uuid(),
    revision: z.number().int().positive(),
    name,
    group_type: groupType,
    default_currency: z.literal("INR"),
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
    return { id: row.id, revision: row.revision, name: row.name, type: row.group_type, start, end };
  });

export const eventSchema = z.object({
  id: z.uuid(),
  event_type: z.enum(["created", "edited"]),
  created_at: z.iso.datetime({ offset: true }),
  revision: z.number().int().positive(),
  split_ledgers: z.object({ name }),
});
