import {
  MAX_STATEMENT_FILE_BYTES,
  MAX_STATEMENT_PAGES,
  MAX_STATEMENT_PASSWORD_LENGTH,
} from "./statements.constants";
import type { StatementFileError, StatementReadError } from "./statements.types";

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
  opening: "Opening PDF…",
  readingPage: (page: number, pageCount: number) => `Reading page ${page} of ${pageCount}…`,
  locked: "This PDF is password-protected.",
  enterPassword: "Enter password",
  extracted: (pageCount: number) =>
    `Unlocked and read ${pageCount} ${pageCount === 1 ? "page" : "pages"}.`,
  nextHint: "Understanding transactions is coming next.",
  tryAgain: "Try again",
  privacyNote: "PDFs are processed on this device.",
} as const;

export const STATEMENT_PASSWORD_MESSAGES = {
  titleStart: "unlock ",
  titleAccent: "statement",
  passwordLabel: "PDF password",
  passwordPlaceholder: "Statement password",
  wrongPassword: "That password didn't work. Check it and try again.",
  remember: "Remember in my vault",
  rememberHint: "Use this password for future statements from this card.",
  unlock: "Unlock PDF",
  cancel: "Cancel",
} as const;

export const STATEMENT_VALIDATION_MESSAGES = {
  passwordRequired: "Enter the PDF password.",
  passwordTooLong: `Use at most ${MAX_STATEMENT_PASSWORD_LENGTH} characters.`,
} as const;

export const STATEMENT_FILE_ERROR_MESSAGES: Record<StatementFileError, string> = {
  pickerFailed: "We couldn't open the file picker. Try again.",
  unreadable: "We couldn't read this file. Download it again and retry.",
  empty: "This file is empty. Choose the statement PDF from your bank.",
  tooLarge: `This file is larger than ${MAX_FILE_MEGABYTES} MB. Choose a monthly statement PDF.`,
  notPdf: "This file isn't a PDF. Choose the statement PDF from your bank.",
};

export const STATEMENT_READ_ERROR_MESSAGES: Record<StatementReadError, string> = {
  unreadable: STATEMENT_FILE_ERROR_MESSAGES.unreadable,
  damaged: "This PDF looks damaged. Download it again from your email.",
  tooManyPages: `This PDF has more than ${MAX_STATEMENT_PAGES} pages. Choose a monthly statement.`,
  tooComplex: "This PDF is too complex to read here. Choose a monthly statement PDF.",
  noText: "This PDF has no readable text. Scanned statements aren't supported.",
  timeout: "Reading this PDF took too long. Try again.",
  unavailable: "The PDF reader couldn't start. Close this screen and try again.",
  failed: "We couldn't read this PDF. Try again or choose another file.",
};
