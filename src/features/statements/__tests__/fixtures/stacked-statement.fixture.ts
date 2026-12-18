import type { PdfPage, PdfTextItem } from "@/features/statements/pdf/pdf.types";

/**
 * Synthetic statement with a stacked layout: the balance summary is a list of
 * labels with values below, "Rs." amounts, and long rows printed across three
 * lines with the date and amount centred on the middle one. No real data.
 */
export type StackedRow = {
  date: string;
  details: string[];
  category: string[];
  amount: string;
};

export type StackedFixture = {
  rows: StackedRow[];
  hasSummaryList: boolean;
};

export const DEFAULT_STACKED_ROWS: StackedRow[] = [
  {
    date: "16/11/2026",
    details: ["UPI_SAMPLE RESTAURANT - Ref No: RT0001"],
    category: ["Miscellaneous Stores"],
    amount: "125.00 Dr",
  },
  {
    date: "20/11/2026",
    details: ["UPI Fuel Surcharge -000000000001-112026 - Ref No:", "00000000000000000000001"],
    category: ["Service Stations ( with or", "without ancillary services)"],
    amount: "7.08 Dr",
  },
  {
    date: "20/11/2026",
    details: ["UPI_SAMPLE FUEL STATION - Ref No: RT0002"],
    category: ["Service Stations ( with or", "without ancillary services)"],
    amount: "600.00 Dr",
  },
  {
    date: "21/11/2026",
    details: ["FUEL SURCHARGE WAIVER - Ref No: 00000000000000000000002"],
    category: [],
    amount: "6.00 Cr",
  },
  {
    date: "30/11/2026",
    details: ["PAYMENT RECEIVED BBPS - Ref No: 00000000000000000000003"],
    category: [],
    amount: "1,000.00 Cr",
  },
];

const item = (text: string, x: number, y: number): PdfTextItem => ({
  text,
  x,
  y,
  width: text.length * 4.2,
  height: 7,
});

/** One- or two-line cells; two-line cells sit 5pt above and below the centred date. */
function cellItems(lines: string[], x: number, centreY: number): PdfTextItem[] {
  if (lines.length < 2) {
    return lines.map((text) => item(text, x, centreY));
  }
  return [item(lines[0]!, x, centreY - 5), item(lines[1]!, x, centreY + 4)];
}

export function buildStackedPages({
  rows = DEFAULT_STACKED_ROWS,
  hasSummaryList = true,
}: Partial<StackedFixture> = {}): PdfPage[] {
  const items: PdfTextItem[] = [
    item("Credit Card Statement", 228, 44),
    item("Statement for SAMPLE Card Number 1234XXXXXXXX5678", 73, 240),
    item("Statement Period:", 128, 262),
    item("17/11/2026 To 16/12/2026", 102, 271),
    item("Statement Date :", 91, 291),
    item("16/12/2026", 156, 291),
    item("Total Amount Due:", 125, 310),
    item("Rs. 626.08", 151, 321),
    item("Minimum Amount Due:", 109, 337),
    item("Rs. 200.00", 157, 346),
    item("Payment Due Date:", 81, 368),
    item("05/01/2027", 156, 368),
  ];

  if (hasSummaryList) {
    items.push(
      item("Previous Balance :", 400, 246),
      item("Rs. 900.00 Dr", 400, 255),
      item("Current Purchases / Cash Advance", 400, 271),
      item("& Other Charges :", 400, 283),
      item("Rs. 732.08 Dr", 400, 291),
      item("Payment & Credits Received :", 400, 328),
      item("Rs. 1,006.00 Cr", 400, 337),
    );
  }

  items.push(
    item("Date", 48, 654),
    { ...item("Transaction Details", 93, 654), width: 83 },
    { ...item("Merchant Category", 377, 654), width: 82 },
    { ...item("Amount (Rs.)", 491, 654), width: 56 },
  );
  rows.forEach((row, index) => {
    const centreY = 675 + index * 21;
    items.push(
      item(row.date, 48, centreY),
      ...cellItems(row.details, 93, centreY),
      ...cellItems(row.category, 377, centreY),
      item(row.amount, 512, centreY),
    );
  });
  items.push(item("------------------End of the Statement------------------", 201, 800));

  return [{ number: 1, width: 595, height: 842, items }];
}
