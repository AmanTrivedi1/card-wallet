import { parseHostMessage } from "./pdf-bridge";
import type {
  PdfExtractCommand,
  PdfExtractionLimits,
  PdfExtractionResult,
  PdfHostCommand,
} from "./pdf.types";

type Send = (command: PdfHostCommand) => void;

type SessionOptions = {
  timeoutMs: number;
  limits: PdfExtractionLimits;
  chunkLength: number;
};

type PendingTransfer = {
  command: PdfExtractCommand;
  chunks: string[];
};

export type ExtractRequest = {
  data: string;
  password?: string;
  onProgress?: (page: number, pageCount: number) => void;
};

type ActiveJob = {
  jobId: number;
  resolve: (result: PdfExtractionResult) => void;
  onProgress?: ExtractRequest["onProgress"];
  timer: ReturnType<typeof setTimeout>;
  pending: PendingTransfer | null;
};

/**
 * Talks to the PDF page: queues work until it is connected and ready, runs one
 * job at a time, drops replies from older jobs and gives up after a timeout.
 */
/** Splits the file into small messages so no single bridge call carries the whole PDF. */
export function splitIntoChunks(data: string, chunkLength: number): string[] {
  const chunks: string[] = [];
  for (let start = 0; start < data.length; start += chunkLength) {
    chunks.push(data.slice(start, start + chunkLength));
  }
  return chunks.length ? chunks : [""];
}

export function createPdfExtractionSession({ timeoutMs, limits, chunkLength }: SessionOptions) {
  let send: Send | null = null;
  let isReady = false;
  let isUnavailable = false;
  let nextJobId = 1;
  let active: ActiveJob | null = null;

  const finish = (result: PdfExtractionResult) => {
    if (!active) {
      return;
    }
    const job = active;
    active = null;
    clearTimeout(job.timer);
    job.resolve(result);
  };

  const stop = (result: PdfExtractionResult) => {
    if (active && !active.pending) {
      send?.({ type: "cancel", jobId: active.jobId });
    }
    finish(result);
  };

  const flushPending = () => {
    const target = send;
    if (!active?.pending || !target || !isReady) {
      return;
    }
    const { command, chunks } = active.pending;
    active.pending = null;
    target(command);
    chunks.forEach((data, index) => target({ type: "chunk", jobId: command.jobId, index, data }));
  };

  const extract = ({ data, password, onProgress }: ExtractRequest) => {
    stop({ status: "cancelled" });
    if (isUnavailable) {
      return Promise.resolve<PdfExtractionResult>({ status: "error", error: "unavailable" });
    }

    const jobId = nextJobId++;
    const chunks = splitIntoChunks(data, chunkLength);
    const command: PdfExtractCommand = {
      type: "extract",
      jobId,
      password,
      limits,
      chunkCount: chunks.length,
    };

    return new Promise<PdfExtractionResult>((resolve) => {
      active = {
        jobId,
        resolve,
        onProgress,
        timer: setTimeout(() => stop({ status: "error", error: "timeout" }), timeoutMs),
        pending: { command, chunks },
      };
      flushPending();
    });
  };

  const handleMessage = (raw: string) => {
    const message = parseHostMessage(raw);
    if (!message) {
      return;
    }

    if (message.type === "ready") {
      isReady = true;
      isUnavailable = false;
      flushPending();
      return;
    }

    if (message.type === "unavailable") {
      isUnavailable = true;
      finish({ status: "error", error: "unavailable" });
      return;
    }

    if (!active || message.jobId !== active.jobId) {
      return;
    }

    switch (message.type) {
      case "progress":
        active.onProgress?.(message.page, message.pageCount);
        break;
      case "password":
        finish({ status: "password", reason: message.reason });
        break;
      case "done":
        finish({ status: "done", pages: message.pages });
        break;
      case "error":
        finish({ status: "error", error: message.error });
        break;
    }
  };

  /** Connects the WebView, or disconnects it with `null`. */
  const attach = (next: Send | null) => {
    send = next;
    flushPending();
  };

  /** The page is gone or being replaced: wait for the next one to report ready. */
  const handleHostLost = () => {
    isReady = false;
    isUnavailable = false;
    finish({ status: "error", error: "unavailable" });
  };

  return {
    extract,
    handleMessage,
    attach,
    handleHostLost,
    cancel: () => stop({ status: "cancelled" }),
  };
}

export type PdfExtractionSession = ReturnType<typeof createPdfExtractionSession>;
