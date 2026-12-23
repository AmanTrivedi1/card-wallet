import type {
  AppCategory,
  StatementFileError,
  StatementImportError,
  TransactionKind,
} from "./statements.types";
import {
  MAX_STATEMENT_FILE_BYTES,
  MAX_STATEMENT_PAGES,
  MAX_STATEMENT_PASSWORD_LENGTH,
} from "./statements.constants";

const MAX_FILE_MEGABYTES = MAX_STATEMENT_FILE_BYTES / (1024 * 1024);

export const STATEMENT_IMPORT_MESSAGES = {
  titleStart: "import ",
  titleAccent: "statement",
  subtitle: "Add a credit card statement to see where your money goes.",
  introTitle: "start with a ",
  introAccent: "statement",
  introBody: "Choose the PDF your bank sent you. Password-protected files are fine.",
  choosePdf: "Choose PDF",
  chooseAnother: "Choose another PDF",
  selectedFile: "Selected statement",
  opening: "Opening PDF…",
  readingPage: (page: number, pageCount: number) => `Reading page ${page} of ${pageCount}…`,
  locked: "This PDF is password-protected.",
  enterPassword: "Enter password",
  tryAgain: "Try again",
  privacyNote: "PDFs are processed on this device.",
} as const;

export const STATEMENT_PASSWORD_MESSAGES = {
  titleStart: "unlock ",
  titleAccent: "statement",
  passwordLabel: "PDF password",
  passwordPlaceholder: "Statement password",
  wrongPassword: "That password didn't work. Check it and try again.",
  savedPasswordWrong: "Your saved password didn't open this PDF. Enter the current one.",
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

export const STATEMENT_IMPORT_ERROR_MESSAGES: Record<StatementImportError, string> = {
  unreadable: STATEMENT_FILE_ERROR_MESSAGES.unreadable,
  damaged: "This PDF looks damaged. Download it again from your email.",
  tooManyPages: `This PDF has more than ${MAX_STATEMENT_PAGES} pages. Choose a monthly statement.`,
  tooComplex: "This PDF is too complex to read here. Choose a monthly statement PDF.",
  noText: "This PDF has no readable text. Scanned statements aren't supported.",
  timeout: "Reading this PDF took too long. Try again.",
  unavailable: "The PDF reader couldn't start. Close this screen and try again.",
  failed: "We couldn't read this PDF. Try again or choose another file.",
  missingDetails:
    "This doesn't look like a credit card statement: we couldn't find its due date, total due or card number.",
  invalidDetails: "Some dates or amounts in this statement don't look right, so we stopped here.",
  unreconciled:
    "The transactions don't add up to the statement totals, so we stopped to avoid wrong numbers.",
  unreadableRows:
    "Some transactions in this statement couldn't be read, so we stopped to avoid missing any.",
  tooManyTransactions: "This statement has too many transactions to read here.",
};

export const STATEMENT_REVIEW_MESSAGES = {
  titleStart: "review ",
  titleAccent: "statement",
  chooseCard: "Choose a card",
  chooseCardHint: (lastFour: string) => `Statement for a card ending •• ${lastFour}`,
  cardEnding: (lastFour: string) => `Card •• ${lastFour}`,
  changeCard: "Change card",
  pickerTitleStart: "choose ",
  pickerTitleAccent: "card",
  pickerBody: (lastFour: string) => `Credit cards in your vault ending •• ${lastFour}.`,
  noMatchingCard: (lastFour: string) =>
    `No credit card in your vault ends in •• ${lastFour}. Add it first, then import again.`,
  addCard: "Add card",
  netSpend: "Net spend",
  purchases: "Purchases",
  refunds: "Refunds",
  paymentsExcluded: "Card payments excluded",
  transactions: "Transactions",
  viewAll: (count: number) => `View all ${count}`,
  showFewer: "Show fewer",
  importTransactions: (count: number) =>
    `Import ${count} ${count === 1 ? "transaction" : "transactions"}`,
  saved: "Statement saved to your vault.",
  replaced: "Saved statement replaced.",
  alreadySaved: "This statement is already saved.",
  passwordSaving: "Saving the password to your vault…",
  passwordSaved: "Password saved for this card's future statements.",
  passwordFailed: "The statement is saved, but the password couldn't be saved.",
  retryPassword: "Save password again",
  done: "Done",
  tryAgain: "Try again",
  replaceTitleStart: "replace saved ",
  replaceTitleAccent: "statement",
  replaceTitleEnd: "?",
  replaceBody: (period: string) =>
    `A statement for ${period} is already saved for this card. Replace it with this one?`,
  replaceConfirm: "Replace",
  replaceCancel: "Keep saved one",
} as const;

export const STATEMENT_WARNING_MESSAGES = {
  cardMismatch: "This statement is for a different card than the one you opened.",
  issuerMismatch: "The bank on this statement differs from the card's bank.",
  dueDayChanged: "The due date differs from this card's bill day.",
  unverified: "This statement has no balance summary, so check the numbers before saving.",
  unclassified: "Some credits couldn't be classified and aren't counted as refunds.",
} as const;

export const STATEMENT_SAVE_ERROR_MESSAGES = {
  network: "We couldn't reach your vault. Check your connection and try again.",
  overlap: "Another saved statement for this card covers part of this period.",
  savedOnAnotherCard: "This PDF is already saved for a different card.",
  stale: "The saved statement changed meanwhile. Review it again before replacing.",
  failed: "We couldn't save this statement. Try again.",
} as const;

export const TRANSACTION_KIND_LABELS: Record<TransactionKind, string> = {
  purchase: "Purchase",
  refund: "Refund",
  payment: "Payment",
  fee: "Fee",
  emi: "EMI",
  cashback: "Cashback",
  interest: "Interest",
  tax: "Tax",
  reversal: "Reversal",
  unknown: "Unclassified",
};

export const STATEMENT_PASSWORD_SETTING_MESSAGES = {
  label: "Statement password",
  saved: "Saved",
  forget: "Forget",
  forgetTitleStart: "forget statement ",
  forgetTitleAccent: "password",
  forgetTitleEnd: "?",
  forgetBody: "You'll be asked for the PDF password next time you import a statement.",
  forgetConfirm: "Forget",
  cancel: "Cancel",
  forgetFailed: "We couldn't forget the password. Check your connection and try again.",
} as const;

export const STATEMENT_HISTORY_MESSAGES = {
  title: "Statements",
  loading: "Loading statements…",
  empty: "No statements yet. Import one to see your spending.",
  loadFailed: "We couldn't load your statements.",
  retry: "Try again",
  transactionCount: (count: number) => `${count} ${count === 1 ? "transaction" : "transactions"}`,
  netSpend: (amount: string) => `${amount} net spend`,
  unreadable: "This statement couldn't be opened.",
} as const;

export const STATEMENT_DETAILS_MESSAGES = {
  titleStart: "statement ",
  titleAccent: "details",
  opening: "Opening statement…",
  unavailableTitle: "Statement unavailable",
  loadFailed: "We couldn't load this statement. Check your connection and try again.",
  notFoundTitle: "Statement not found",
  notFound: "This statement was deleted or isn't in your vault.",
  unreadable: "This statement couldn't be opened. Lock and unlock your vault, then try again.",
  back: "Back to cards",
  unverified: "This statement had no balance summary, so its numbers weren't cross-checked.",
  deleteStatement: "Delete statement",
  deleteTitleStart: "delete this ",
  deleteTitleAccent: "statement",
  deleteTitleEnd: "?",
  deleteBody: (period: string) =>
    `The statement for ${period} will be deleted from your vault. The card and its saved password stay.`,
  deleteConfirm: "Delete",
  cancel: "Cancel",
  deleteFailed: "We couldn't delete this statement. Check your connection and try again.",
} as const;

export const APP_CATEGORY_LABELS: Record<AppCategory, string> = {
  dining: "Dining",
  shopping: "Shopping",
  travel: "Travel",
  fuel: "Fuel",
  bills: "Bills",
  entertainment: "Entertainment",
  other: "Other",
};

export const CATEGORY_MESSAGES = {
  titleStart: "choose ",
  titleAccent: "category",
  remember: (merchant: string) => `Always use for ${merchant}`,
  rememberHint: "Applies to this merchant on every statement.",
  save: "Save category",
  forgetRule: (merchant: string) => `Forget category for ${merchant}`,
  saveFailed: "We couldn't save this category. Check your connection and try again.",
  changeCategory: "Change category",
  splitPurchase: "Split this purchase",
} as const;
