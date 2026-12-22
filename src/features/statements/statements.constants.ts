export const STATEMENT_MIME_TYPE = "application/pdf";
export const MAX_STATEMENT_FILE_BYTES = 20 * 1024 * 1024;
export const PDF_HEADER = "%PDF-";
export const PDF_HEADER_SEARCH_BYTES = 1024;
export const MAX_STATEMENT_PAGES = 50;
export const MAX_PAGE_TEXT_ITEMS = 5_000;
export const MAX_TEXT_ITEM_LENGTH = 1_000;
export const MAX_PDF_HOST_MESSAGE_LENGTH = 4 * 1024 * 1024;
export const PDF_TRANSFER_CHUNK_LENGTH = 256 * 1024;
export const PDF_EXTRACTION_TIMEOUT_MS = 30_000;
export const PDF_HOST_ORIGIN = "https://pdf-host.invalid";
export const MAX_STATEMENT_PASSWORD_LENGTH = 64;
export const MAX_STATEMENT_TRANSACTIONS = 2_000;
export const MAX_AMOUNT_PAISE = 100_000_000_000;
export const TEXT_LINE_TOLERANCE = 2;
export const TRANSACTION_KINDS = [
  "purchase",
  "refund",
  "payment",
  "fee",
  "emi",
  "cashback",
  "interest",
  "tax",
  "reversal",
  "unknown",
] as const;
export const APP_CATEGORIES = [
  "dining",
  "shopping",
  "travel",
  "fuel",
  "bills",
  "entertainment",
  "other",
] as const;
export const MERCHANT_KEY_WORDS = 3;
export const MERCHANT_PREFERENCES_PAYLOAD_VERSION = 1;
export const STATEMENT_PAYLOAD_VERSION = 1;
export const STATEMENT_SETTINGS_PAYLOAD_VERSION = 1;
export const STATEMENT_FINGERPRINT_PURPOSE = "card-wallet statement fingerprint v1";
export const PURCHASE_SOURCE_PURPOSE = "card-wallet purchase source v1";
export const SAVE_RETRY_DELAYS_MS = [2_000, 10_000, 30_000] as const;
export const REVIEW_PREVIEW_ROWS = 3;
export const TRANSACTION_LIST_BATCH_SIZE = 10;
export const TRANSACTION_LIST_WINDOW_SIZE = 5;
