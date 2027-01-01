import { z } from "zod";
import { requireOptionalNativeModule } from "expo";
import { readSharedContent } from "@/lib/shared-content";
import type { ReceiptLine } from "@/features/split/purchases/utils/receipt";

const linesSchema = z.array(
  z.object({ text: z.string(), bounds: z.object({ height: z.number() }).nullable() }),
);

const textReader = requireOptionalNativeModule<{ readImage?: (uri: string) => Promise<unknown> }>(
  "CardCamera",
);

export function readSharedReceipt(): Promise<ReceiptLine[]> {
  return readSharedContent(async (shared) => {
    const picture = shared.find((item) => item.contentType === "image");
    if (picture?.contentUri) {
      const lines = linesSchema.parse(await textReader?.readImage?.(picture.contentUri));
      return lines.map(({ text, bounds }) => ({ text, height: bounds?.height ?? 0 }));
    }
    const text = shared.find((item) => item.shareType === "text")?.value ?? "";
    return text.split("\n").map((line) => ({ text: line, height: 0 }));
  }).catch(() => []);
}
