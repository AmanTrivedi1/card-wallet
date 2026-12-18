export type PdfTextItem = {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

export type PdfPage = {
  number: number;
  width: number;
  height: number;
  items: PdfTextItem[];
};

export type PdfPasswordReason = "needed" | "wrong";

export type PdfExtractionError =
  "damaged" | "tooManyPages" | "tooComplex" | "noText" | "timeout" | "unavailable" | "failed";

export type PdfExtractionResult =
  | { status: "done"; pages: PdfPage[] }
  | { status: "password"; reason: PdfPasswordReason }
  | { status: "error"; error: PdfExtractionError }
  | { status: "cancelled" };

export type PdfExtractionLimits = {
  maxPages: number;
  maxItemsPerPage: number;
  maxItemLength: number;
};

export type PdfExtractCommand = {
  type: "extract";
  jobId: number;
  password?: string;
  limits: PdfExtractionLimits;
  chunkCount: number;
};

export type PdfChunkCommand = {
  type: "chunk";
  jobId: number;
  index: number;
  data: string;
};

export type PdfHostCommand =
  PdfExtractCommand | PdfChunkCommand | { type: "cancel"; jobId: number };
