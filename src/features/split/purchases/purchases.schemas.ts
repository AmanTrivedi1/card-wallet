import { z } from "zod";
import { currencySchema } from "@/features/split/shared/currencies";

export const purchaseSource = z.string().regex(/^[0-9a-f]{64}$/);

/** `can_open` is false after leaving the group the expense belongs to. */
export const sharedPurchase = z.object({
  source: purchaseSource,
  expense_id: z.uuid(),
  title: z.string(),
  group_name: z.string().nullable(),
  share_minor: z.number().int(),
  currency: currencySchema,
  can_open: z.boolean(),
});

export type SharedPurchase = z.infer<typeof sharedPurchase>;
