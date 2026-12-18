/**
 * Wording that Indian card statements use for the same facts. Adding a bank
 * that phrases a label differently means adding one string here, not code.
 * Labels are lower case and compared against normalized text.
 */
export const SUMMARY_LABELS = {
  statementDate: ["statement generation date", "statement date", "bill date", "billing date"],
  dueDate: ["payment due date", "due date", "pay by date", "payment due by"],
  period: ["statement period", "billing period", "billing cycle"],
  totalDue: ["total payment due", "total amount due", "total dues", "total due", "amount due"],
  minimumDue: [
    "minimum payment due",
    "minimum amount due",
    "min. amount due",
    "min amount due",
    "minimum due",
  ],
  cardNumber: ["credit card number", "card number", "card no"],
} as const;

export type SummaryField = keyof typeof SUMMARY_LABELS;

/** Which side of the ledger a printed column belongs to. */
export type LedgerSide = "opening" | "credit" | "debit" | "closing";

export const LEDGER_LABELS: readonly { label: string; side: LedgerSide }[] = [
  { label: "previous statement balance", side: "opening" },
  { label: "previous balance", side: "opening" },
  { label: "opening balance", side: "opening" },
  { label: "payments/credits", side: "credit" },
  { label: "payment/credits", side: "credit" },
  { label: "payments", side: "credit" },
  { label: "other credits", side: "credit" },
  { label: "credits", side: "credit" },
  { label: "purchases & other debits", side: "debit" },
  { label: "purchase/debits", side: "debit" },
  { label: "purchases", side: "debit" },
  { label: "purchase", side: "debit" },
  { label: "cash advance", side: "debit" },
  { label: "other debit&charges", side: "debit" },
  { label: "fees & charges", side: "debit" },
  { label: "finance charges", side: "debit" },
  { label: "other charges", side: "debit" },
  { label: "total payment due", side: "closing" },
  { label: "total amount due", side: "closing" },
  { label: "total dues", side: "closing" },
];

/** The same balance facts when printed as a list of labels with values, not one row. */
export const LEDGER_FIELD_LABELS = {
  opening: ["previous statement balance", "previous balance", "opening balance"],
  debits: ["current purchases", "purchases & other charges", "purchases/debits", "total debits"],
  credits: [
    "payment & credits received",
    "payments & credits received",
    "payments/credits",
    "payment/credits",
    "total credits",
  ],
} as const;

export const TABLE_HEADER_WORDS = { date: "date", amount: "amount", category: "category" } as const;

export const STATEMENT_END_MARKERS = ["end of statement", "end of the statement"] as const;

/** Display names only. Parsing never depends on the issuer. */
export const STATEMENT_ISSUERS: readonly { name: string; pattern: RegExp }[] = [
  { name: "Axis Bank", pattern: /\baxis bank\b/i },
  { name: "HDFC Bank", pattern: /\bhdfc bank\b/i },
  { name: "ICICI Bank", pattern: /\bicici bank\b/i },
  { name: "SBI Card", pattern: /\bsbi card\b/i },
  { name: "Kotak Mahindra Bank", pattern: /\bkotak\b/i },
  { name: "IndusInd Bank", pattern: /\bindusind\b/i },
  { name: "RBL Bank", pattern: /\brbl bank\b/i },
  { name: "Yes Bank", pattern: /\byes bank\b/i },
  { name: "IDFC FIRST Bank", pattern: /\bidfc first\b/i },
  { name: "AU Small Finance Bank", pattern: /\bau small finance\b/i },
  { name: "American Express", pattern: /\bamerican express\b/i },
  { name: "HSBC", pattern: /\bhsbc\b/i },
  { name: "Standard Chartered", pattern: /\bstandard chartered\b/i },
  { name: "Federal Bank", pattern: /\bfederal bank\b/i },
];
