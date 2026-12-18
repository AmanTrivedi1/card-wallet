import type { PdfPage, PdfTextItem } from "@/features/statements/pdf/pdf.types";

/**
 * Synthetic statement with an inline layout: labels and values on
 * one line, two-digit years and month names, credits marked "Cr", no category
 * column and an optional balance row. No real data.
 */
export type InlineRow = { text: string; amount: string };

export type InlineFixture = {
  rows: InlineRow[];
  hasLedger: boolean;
};

export const DEFAULT_INLINE_ROWS: InlineRow[] = [
  { text: "16/11/26 SAMPLE GROCER, DELHI", amount: "1,200.00" },
  { text: "20 Nov 2026 SAMPLE FUEL STATION", amount: "2,250.00" },
  { text: "25-11-2026 PAYMENT RECEIVED - THANK YOU", amount: "500.00 Cr" },
];

const item = (text: string, x: number, y: number): PdfTextItem => ({
  text,
  x,
  y,
  width: text.length * 5,
  height: 9,
});

export function buildInlinePages({
  rows = DEFAULT_INLINE_ROWS,
  hasLedger = true,
}: Partial<InlineFixture> = {}): PdfPage[] {
  const items: PdfTextItem[] = [
    item("SAMPLE CREDIT CARD STATEMENT", 40, 40),
    item("Card Number: XXXX XXXX XXXX 9876", 40, 70),
    item("Statement Date: 15 Dec 2026", 40, 85),
    item("Payment Due Date: 05 Jan 2027", 40, 100),
    item("Total Amount Due: 3,450.00", 40, 115),
    item("Minimum Amount Due: 172.50", 40, 130),
  ];

  if (hasLedger) {
    items.push(
      item("Opening Balance", 40, 160),
      item("Payment/Credits", 140, 160),
      item("Purchase/Debits", 240, 160),
      item("Finance Charges", 340, 160),
      item("Total Dues", 440, 160),
      item("500.00", 40, 174),
      item("500.00", 140, 174),
      item("3,450.00", 240, 174),
      item("0.00", 340, 174),
      item("3,450.00", 440, 174),
    );
  }

  items.push(
    item("Date", 40, 210),
    item("Transaction Description", 120, 210),
    item("Amount (in Rs.)", 470, 210),
  );
  rows.forEach((row, index) => {
    const y = 226 + index * 14;
    items.push(item(row.text, 40, y), item(row.amount, 470, y));
  });

  return [{ number: 1, width: 595, height: 842, items }];
}
