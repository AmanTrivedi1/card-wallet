import { z } from "zod";
import { supabase } from "@/lib/supabase";
import type { BinInfo } from "@/features/cards/cards.types";
import { CARD_NETWORKS, CARD_TYPES } from "@/features/cards/cards.constants";

const binInfoResponseSchema = z
  .object({
    found: z.literal(true),
    issuerName: z.string().nullable(),
    cardType: z.enum(CARD_TYPES).nullable(),
    cardLevel: z.string().nullable(),
    network: z.enum(CARD_NETWORKS).nullable(),
    country: z.string().nullable(),
  })
  .strict();

export function parseBinResponse(data: unknown): BinInfo | null {
  const parsed = binInfoResponseSchema.safeParse(data);

  if (!parsed.success) {
    return null;
  }

  const { issuerName, cardType, cardLevel, network, country } = parsed.data;
  return { issuerName, cardType, cardLevel, network, country };
}

export async function lookupBin(bin: string): Promise<BinInfo | null> {
  if (!/^\d{6,8}$/.test(bin)) {
    return null;
  }

  try {
    const { data, error } = await supabase.functions.invoke<unknown>("bin-lookup", {
      body: { bin },
    });

    return error ? null : parseBinResponse(data);
  } catch {
    return null;
  }
}
