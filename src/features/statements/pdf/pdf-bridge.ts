import { z } from "zod";
import {
  MAX_PAGE_TEXT_ITEMS,
  MAX_PDF_HOST_MESSAGE_LENGTH,
  MAX_STATEMENT_PAGES,
  MAX_TEXT_ITEM_LENGTH,
} from "@/features/statements/statements.constants";

const coordinate = z.number().finite();
const jobId = z.number().int().positive();

const textItemSchema = z.object({
  text: z.string().min(1).max(MAX_TEXT_ITEM_LENGTH),
  x: coordinate,
  y: coordinate,
  width: coordinate.nonnegative(),
  height: coordinate.nonnegative(),
});

const pageSchema = z.object({
  number: z.number().int().positive().max(MAX_STATEMENT_PAGES),
  width: coordinate.positive(),
  height: coordinate.positive(),
  items: z.array(textItemSchema).max(MAX_PAGE_TEXT_ITEMS),
});

const hostMessageSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("ready") }),
  z.object({ type: z.literal("unavailable") }),
  z.object({
    type: z.literal("progress"),
    jobId,
    page: z.number().int().positive(),
    pageCount: z.number().int().positive(),
  }),
  z.object({
    type: z.literal("password"),
    jobId,
    reason: z.enum(["needed", "wrong"]),
  }),
  z.object({
    type: z.literal("done"),
    jobId,
    pages: z.array(pageSchema).min(1).max(MAX_STATEMENT_PAGES),
  }),
  z.object({
    type: z.literal("error"),
    jobId,
    error: z.enum(["damaged", "tooManyPages", "tooComplex", "noText", "failed"]),
  }),
]);

export type PdfHostMessage = z.infer<typeof hostMessageSchema>;

export function parseHostMessage(raw: string): PdfHostMessage | null {
  if (raw.length > MAX_PDF_HOST_MESSAGE_LENGTH) {
    return null;
  }

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }

  const result = hostMessageSchema.safeParse(value);
  return result.success ? result.data : null;
}
