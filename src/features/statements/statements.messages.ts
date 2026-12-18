import { MAX_STATEMENT_FILE_BYTES } from "./statements.constants";
import type { StatementFileError } from "./statements.types";

const MAX_FILE_MEGABYTES = MAX_STATEMENT_FILE_BYTES / (1024 * 1024);

export const STATEMENT_IMPORT_MESSAGES = {
  titleStart: "import ",
  titleAccent: "statement",
  subtitle: "Add a credit card statement to see where your money goes.",
  introTitle: "Start with a statement",
  introBody: "Choose the PDF your bank sent you. Password-protected files are fine.",
  choosePdf: "Choose PDF",
  chooseAnother: "Choose another PDF",
  selectedFile: "Selected statement",
  readyHint: "Ready to unlock. Reading statements is coming next.",
  privacyNote: "PDFs are processed on this device.",
} as const;

export const STATEMENT_FILE_ERROR_MESSAGES: Record<StatementFileError, string> = {
  pickerFailed: "We couldn't open the file picker. Try again.",
  unreadable: "We couldn't read this file. Download it again and retry.",
  empty: "This file is empty. Choose the statement PDF from your bank.",
  tooLarge: `This file is larger than ${MAX_FILE_MEGABYTES} MB. Choose a monthly statement PDF.`,
  notPdf: "This file isn't a PDF. Choose the statement PDF from your bank.",
};
