import type { PdfPage, PdfTextItem } from "@/features/statements/pdf/pdf.types";

/**
 * Synthetic statement with a column layout: summary labels with values below,
 * a balance row and a table with a category column. Coordinates follow a real
 * Indian card statement; the issuer line exercises bank-name detection. No real data.
 */
export type ColumnRow = {
  date: string;
  details: string;
  category?: string;
  amount: string;
  side: "Dr" | "Cr";
  /** Continuation text printed on the next line under the details column. */
  wrapped?: string;
};

export type ColumnFixture = {
  summary: string[];
  cardNumber: string | null;
  ledger: string[] | null;
  pages: ColumnRow[][];
  hasEndMarker: boolean;
};

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 1080;
const ROW_GAP = 10;

export const DEFAULT_COLUMN_FIXTURE: ColumnFixture = {
  summary: ["1,299.00", "100.00", "09/11/2026 - 07/12/2026", "27/12/2026", "07/12/2026"],
  cardNumber: "1234567*****4321",
  ledger: ["5,000.00 Dr", "5,000.00", "2.00", "1,301.00", "0.00", "0.00", "1,299.00 Dr"],
  pages: [
    [
      {
        date: "08/11/2026",
        details: "SAMPLE SPORTS STORE,BANGALORE",
        category: "RETAIL STORES",
        amount: "1,299.00",
        side: "Dr",
      },
      {
        date: "15/11/2026",
        details: "SAMPLEPAY*HOTEL BOOKING,MUMBAI",
        category: "HOTELS",
        amount: "2.00",
        side: "Dr",
      },
      {
        date: "15/11/2026",
        details: "SAMPLEPAY*HOTEL BOOKING,MUMBAI",
        category: "HOTELS",
        amount: "2.00",
        side: "Cr",
      },
      { date: "17/11/2026", details: "MB PAYMENT #SAMPLE123", amount: "5,000.00", side: "Cr" },
    ],
  ],
  hasEndMarker: true,
};

const item = (text: string, x: number, y: number): PdfTextItem => ({
  text,
  x,
  y,
  width: text.length * 4.6,
  height: 8,
});

function header(): PdfTextItem[] {
  return [
    item("DATE", 50, 319),
    { ...item("TRANSACTION DETAILS", 184, 319), width: 77 },
    { ...item("MERCHANT CATEGORY", 387, 319), width: 77 },
    { ...item("AMOUNT (Rs.)", 514, 319), width: 49 },
  ];
}

function rowItems(rows: ColumnRow[], startY: number): { items: PdfTextItem[]; endY: number } {
  const items: PdfTextItem[] = [];
  let y = startY;
  for (const row of rows) {
    items.push(item(row.date, 35, y), item(row.details, 90, y));
    if (row.category) {
      items.push(item(row.category, 360, y));
    }
    items.push(item(`${row.amount} ${row.side}`, 544, y));
    if (row.wrapped) {
      y += ROW_GAP;
      items.push(item(row.wrapped, 90, y));
    }
    y += ROW_GAP;
  }
  return { items, endY: y };
}

function firstPage(fixture: ColumnFixture, rows: ColumnRow[], isLast: boolean): PdfTextItem[] {
  const items: PdfTextItem[] = [
    item("Axis Bank REWARDS Credit Card", 306, 60),
    item("TEST CARDHOLDER", 31, 95),
    item("PAYMENT SUMMARY", 252, 210),
    item("Total Payment Due", 52, 224),
    item("Minimum Payment Due", 152, 224),
    item("Statement Period", 272, 224),
    item("Payment Due Date", 381, 224),
    item("Statement Generation Date", 472, 224),
  ];
  const summaryX = [72, 180, 260, 393, 510];
  fixture.summary.forEach((value, index) => items.push(item(value, summaryX[index]!, 237)));

  items.push(item("Credit Card Number", 51, 253), item("Credit Limit", 172, 253));
  if (fixture.cardNumber) {
    items.push(item(fixture.cardNumber, 51, 267));
  }
  items.push(item("120,000.00", 173, 267));

  if (fixture.ledger) {
    items.push(
      item(
        "Previous Balance - Payments - Credits + Purchase + Cash Advance + Other Debit&Charges =Total Payment Due",
        69,
        280,
      ),
      item("Making only the minimum payment every", 479, 280),
    );
    const ledgerX = [46, 114, 172, 211, 273, 343, 416];
    fixture.ledger.forEach((value, index) => items.push(item(value, ledgerX[index]!, 294)));
  }

  items.push(item("Account Summary", 272, 307), ...header());
  if (fixture.cardNumber) {
    items.push(item("Card No:", 83, 329), item(fixture.cardNumber.slice(1), 122, 329));
  }

  const { items: rowsOnPage, endY } = rowItems(rows, 339);
  items.push(...rowsOnPage);
  if (isLast && fixture.hasEndMarker) {
    items.push(item("**** End of Statement ****", 254, endY + 4));
  }
  items.push(item("Your cheque should be payable to Axis Bank Card No.0000000", 70, 643));
  return items;
}

function laterPage(fixture: ColumnFixture, rows: ColumnRow[], isLast: boolean): PdfTextItem[] {
  const items = header();
  const { items: rowsOnPage, endY } = rowItems(rows, 339);
  items.push(...rowsOnPage);
  if (isLast && fixture.hasEndMarker) {
    items.push(item("**** End of Statement ****", 254, endY + 4));
  }
  return items;
}

export function buildColumnPages(overrides: Partial<ColumnFixture> = {}): PdfPage[] {
  const fixture = { ...DEFAULT_COLUMN_FIXTURE, ...overrides };
  return fixture.pages.map((rows, index) => {
    const isLast = index === fixture.pages.length - 1;
    return {
      number: index + 1,
      width: PAGE_WIDTH,
      height: PAGE_HEIGHT,
      items: index === 0 ? firstPage(fixture, rows, isLast) : laterPage(fixture, rows, isLast),
    };
  });
}
