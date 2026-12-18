import type { PdfExtractionError } from "./pdf/pdf.types";

export type PickedStatementFile = {
  uri: string;
  name: string;
};

export type StatementFile = PickedStatementFile & {
  sizeBytes: number;
};

export type StatementFileError = "pickerFailed" | "unreadable" | "empty" | "tooLarge" | "notPdf";

export type StatementFileCheck =
  { ok: true; file: StatementFile } | { ok: false; error: StatementFileError };

export type StatementReadError = PdfExtractionError | "unreadable";
