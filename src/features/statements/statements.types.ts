import type { PdfExtractionError } from "./pdf/pdf.types";
import type { APP_CATEGORIES, TRANSACTION_KINDS } from "./statements.constants";

export type PickedStatementFile = {
  uri: string;
  name: string;
  /** Set when the file came from a statement email. */
  emailId?: string;
};

export type StatementFile = PickedStatementFile & {
  sizeBytes: number;
};

export type StatementFileError =
  "pickerFailed" | "downloadFailed" | "unreadable" | "empty" | "tooLarge" | "notPdf";

export type StatementFileCheck =
  { ok: true; file: StatementFile } | { ok: false; error: StatementFileError };

export type StatementReadError = PdfExtractionError | "unreadable";

export type TransactionKind = (typeof TRANSACTION_KINDS)[number];

export type TransactionDirection = "debit" | "credit";

export type AppCategory = (typeof APP_CATEGORIES)[number];

export type TransactionSource = {
  page: number;
  line: number;
};

export type StatementTransaction = {
  id: string;
  date: string;
  description: string;
  category: string | null;
  amountPaise: number;
  direction: TransactionDirection;
  kind: TransactionKind;
  source: TransactionSource;
  categoryOverride?: AppCategory;
};

/** The statement's balance row. Opening and closing are signed: positive is owed to the bank. */
export type StatementLedger = {
  openingPaise: number;
  debitsPaise: number;
  creditsPaise: number;
  closingPaise: number;
};

/** "reconciled": rows add up to the balance row. "unverified": the statement prints none. */
export type StatementVerification = "reconciled" | "unverified";

export type ParsedStatement = {
  issuerName: string | null;
  cardLastFour: string;
  periodStart: string | null;
  periodEnd: string;
  statementDate: string;
  dueDate: string;
  /** Signed like the ledger: negative is a credit balance. */
  totalDuePaise: number;
  minimumDuePaise: number | null;
  ledger: StatementLedger | null;
  verification: StatementVerification;
  transactions: StatementTransaction[];
};

export type StatementParseError =
  | "missingDetails"
  | "invalidDetails"
  | "unreconciled"
  | "unreadableRows"
  | "tooManyTransactions"
  | "failed";

export type StatementParseResult =
  { ok: true; statement: ParsedStatement } | { ok: false; error: StatementParseError };

export type StatementImportError = StatementReadError | StatementParseError;
