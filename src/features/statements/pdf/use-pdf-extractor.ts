import { useEffect, useState } from "react";
import {
  MAX_PAGE_TEXT_ITEMS,
  MAX_STATEMENT_PAGES,
  MAX_TEXT_ITEM_LENGTH,
  PDF_EXTRACTION_TIMEOUT_MS,
  PDF_TRANSFER_CHUNK_LENGTH,
} from "@/features/statements/statements.constants";
import { createPdfExtractionSession, type ExtractRequest } from "./pdf-extraction-session";
import type { PdfExtractorHostProps } from "./pdf-extractor-host";

/**
 * Owns the hidden PDF page. It mounts on the first request so opening the
 * screen stays instant, and remounts if Android kills its process.
 */
export function usePdfExtractor() {
  const [session] = useState(() =>
    createPdfExtractionSession({
      timeoutMs: PDF_EXTRACTION_TIMEOUT_MS,
      chunkLength: PDF_TRANSFER_CHUNK_LENGTH,
      limits: {
        maxPages: MAX_STATEMENT_PAGES,
        maxItemsPerPage: MAX_PAGE_TEXT_ITEMS,
        maxItemLength: MAX_TEXT_ITEM_LENGTH,
      },
    }),
  );
  const [isHostMounted, setIsHostMounted] = useState(false);
  const [hostKey, setHostKey] = useState(0);

  useEffect(() => session.cancel, [session]);

  const restartHost = () => {
    session.handleHostLost();
    setHostKey((key) => key + 1);
  };

  const extract = async (request: ExtractRequest) => {
    setIsHostMounted(true);
    const result = await session.extract(request);
    if (result.status === "error" && result.error === "unavailable") {
      restartHost();
    }
    return result;
  };

  const props: PdfExtractorHostProps = {
    ref: (webView) =>
      session.attach(webView ? (command) => webView.postMessage(JSON.stringify(command)) : null),
    onMessage: session.handleMessage,
    onHostLost: restartHost,
  };

  return {
    host: isHostMounted ? { key: hostKey, props } : null,
    extract,
    cancel: session.cancel,
  };
}

export type PdfExtractor = ReturnType<typeof usePdfExtractor>;
