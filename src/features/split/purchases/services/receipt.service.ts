import { z } from "zod";
import { requireOptionalNativeModule } from "expo";
import type { ReceiptLine } from "@/features/split/purchases/utils/receipt";
import {
  clearSharedPayloads,
  getResolvedSharedPayloadsAsync,
  getSharedPayloads,
} from "expo-sharing";

const linesSchema = z.array(
  z.object({ text: z.string(), bounds: z.object({ height: z.number() }).nullable() }),
);

const textReader = requireOptionalNativeModule<{ readImage?: (uri: string) => Promise<unknown> }>(
  "CardCamera",
);

let isReading = false;

export function hasSharedReceipt() {
  return !isReading && getSharedPayloads().length > 0;
}

export async function readSharedReceipt(): Promise<ReceiptLine[]> {
  isReading = true;
  try {
    const shared = await getResolvedSharedPayloadsAsync();
    const picture = shared.find((item) => item.contentType === "image");
    if (picture?.contentUri) {
      const lines = linesSchema.parse(await textReader?.readImage?.(picture.contentUri));
      return lines.map(({ text, bounds }) => ({ text, height: bounds?.height ?? 0 }));
    }
    const text = shared.find((item) => item.shareType === "text")?.value ?? "";
    return text.split("\n").map((line) => ({ text: line, height: 0 }));
  } catch {
    return [];
  } finally {
    clearSharedPayloads();
    isReading = false;
  }
}
