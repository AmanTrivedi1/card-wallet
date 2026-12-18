import {
  buildColumnPages,
  DEFAULT_COLUMN_FIXTURE,
  type ColumnRow,
} from "@/features/statements/__tests__/fixtures/column-statement.fixture";
import {
  buildInlinePages,
  DEFAULT_INLINE_ROWS,
} from "@/features/statements/__tests__/fixtures/inline-statement.fixture";
import {
  buildStackedPages,
  DEFAULT_STACKED_ROWS,
} from "@/features/statements/__tests__/fixtures/stacked-statement.fixture";
import { parseStatement } from "@/features/statements/parsing/parse-statement";
import type { ParsedStatement } from "@/features/statements/statements.types";

const parseOk = (pages: Parameters<typeof parseStatement>[0]): ParsedStatement => {
  const result = parseStatement(pages);
  if (!result.ok) {
    throw new Error(`Expected a parsed statement, got ${result.error}`);
  }
  return result.statement;
};

const rowSummary = ({
  date,
  description,
  category,
  amountPaise,
  direction,
  kind,
}: ParsedStatement["transactions"][number]) => ({
  date,
  description,
  category,
  amountPaise,
  direction,
  kind,
});

const purchase = (date: string, details: string, amount: string): ColumnRow => ({
  date,
  details,
  category: "RETAIL STORES",
  amount,
  side: "Dr",
});

describe("parseStatement with a column layout", () => {
  it("reads the summary and reconciles the balance row", () => {
    expect(parseOk(buildColumnPages())).toMatchObject({
      issuerName: "Axis Bank",
      cardLastFour: "4321",
      periodStart: "2026-11-09",
      periodEnd: "2026-12-07",
      statementDate: "2026-12-07",
      dueDate: "2026-12-27",
      totalDuePaise: 129_900,
      minimumDuePaise: 10_000,
      ledger: {
        openingPaise: 500_000,
        creditsPaise: 500_200,
        debitsPaise: 130_100,
        closingPaise: 129_900,
      },
      verification: "reconciled",
    });
  });

  it("reads rows with category, direction and kind", () => {
    const { transactions } = parseOk(buildColumnPages());

    expect(transactions.map(rowSummary)).toEqual([
      {
        date: "2026-11-08",
        description: "SAMPLE SPORTS STORE,BANGALORE",
        category: "RETAIL STORES",
        amountPaise: 129_900,
        direction: "debit",
        kind: "purchase",
      },
      {
        date: "2026-11-15",
        description: "SAMPLEPAY*HOTEL BOOKING,MUMBAI",
        category: "HOTELS",
        amountPaise: 200,
        direction: "debit",
        kind: "purchase",
      },
      {
        date: "2026-11-15",
        description: "SAMPLEPAY*HOTEL BOOKING,MUMBAI",
        category: "HOTELS",
        amountPaise: 200,
        direction: "credit",
        kind: "refund",
      },
      {
        date: "2026-11-17",
        description: "MB PAYMENT #SAMPLE123",
        category: null,
        amountPaise: 500_000,
        direction: "credit",
        kind: "payment",
      },
    ]);
    expect(new Set(transactions.map((transaction) => transaction.id)).size).toBe(4);
  });

  it("keeps identical purchases as separate rows", () => {
    const row = purchase("10/11/2026", "SAMPLE CAFE,PUNE", "650.50");
    const { transactions } = parseOk(
      buildColumnPages({
        summary: ["1,301.00", "100.00", "09/11/2026 - 07/12/2026", "27/12/2026", "07/12/2026"],
        ledger: ["0.00", "0.00", "0.00", "1,301.00", "0.00", "0.00", "1,301.00 Dr"],
        pages: [[row, row]],
      }),
    );

    expect(transactions).toHaveLength(2);
    expect(transactions[0]!.id).not.toBe(transactions[1]!.id);
  });

  it("joins wrapped descriptions and follows tables across pages", () => {
    const [first, second, third, fourth] = DEFAULT_COLUMN_FIXTURE.pages[0]!;
    const { transactions } = parseOk(
      buildColumnPages({
        pages: [
          [{ ...first!, wrapped: "SECOND LINE OF NAME" }, second!],
          [third!, fourth!],
        ],
      }),
    );

    expect(transactions).toHaveLength(4);
    expect(transactions[0]!.description).toBe("SAMPLE SPORTS STORE,BANGALORE SECOND LINE OF NAME");
    expect(transactions[2]!.source.page).toBe(2);
  });

  it("refuses rows that do not add up to the balance row", () => {
    const [first, ...rest] = DEFAULT_COLUMN_FIXTURE.pages[0]!;

    expect(
      parseStatement(buildColumnPages({ pages: [[{ ...first!, amount: "1,299.10" }, ...rest]] })),
    ).toEqual({ ok: false, error: "unreconciled" });
    expect(parseStatement(buildColumnPages({ pages: [rest] }))).toEqual({
      ok: false,
      error: "unreconciled",
    });
  });

  it("rejects impossible or inconsistent dates and totals", () => {
    const summary = DEFAULT_COLUMN_FIXTURE.summary;
    const withSummary = (changes: Record<number, string>) =>
      parseStatement(
        buildColumnPages({ summary: summary.map((value, index) => changes[index] ?? value) }),
      );

    expect(withSummary({ 3: "01/12/2026" })).toEqual({ ok: false, error: "invalidDetails" });
    expect(withSummary({ 0: "9.99" })).toEqual({ ok: false, error: "invalidDetails" });
    expect(withSummary({ 3: "31/02/2026" })).toEqual({ ok: false, error: "missingDetails" });
  });

  it("stops at the transaction limit", () => {
    const rows = Array.from({ length: 2_001 }, (_, index) =>
      purchase("10/11/2026", `SAMPLE SHOP ${index}`, "1.00"),
    );

    expect(parseStatement(buildColumnPages({ pages: [rows] }))).toEqual({
      ok: false,
      error: "tooManyTransactions",
    });
  });
});

describe("parseStatement with an inline layout", () => {
  it("reads inline labels, mixed date formats and Cr credits", () => {
    const statement = parseOk(buildInlinePages());

    expect(statement).toMatchObject({
      issuerName: null,
      cardLastFour: "9876",
      periodStart: null,
      periodEnd: "2026-12-15",
      statementDate: "2026-12-15",
      dueDate: "2027-01-05",
      totalDuePaise: 345_000,
      minimumDuePaise: 17_250,
      verification: "reconciled",
    });
    expect(statement.transactions.map(rowSummary)).toEqual([
      {
        date: "2026-11-16",
        description: "SAMPLE GROCER, DELHI",
        category: null,
        amountPaise: 120_000,
        direction: "debit",
        kind: "purchase",
      },
      {
        date: "2026-11-20",
        description: "SAMPLE FUEL STATION",
        category: null,
        amountPaise: 225_000,
        direction: "debit",
        kind: "purchase",
      },
      {
        date: "2026-11-25",
        description: "PAYMENT RECEIVED - THANK YOU",
        category: null,
        amountPaise: 50_000,
        direction: "credit",
        kind: "payment",
      },
    ]);
  });

  it("marks statements without a balance row as unverified", () => {
    const statement = parseOk(buildInlinePages({ hasLedger: false }));

    expect(statement.ledger).toBeNull();
    expect(statement.verification).toBe("unverified");
    expect(statement.transactions).toHaveLength(DEFAULT_INLINE_ROWS.length);
  });

  it("still refuses a balance row that the rows do not match", () => {
    const rows = DEFAULT_INLINE_ROWS.slice(0, 2);

    expect(parseStatement(buildInlinePages({ rows }))).toEqual({
      ok: false,
      error: "unreconciled",
    });
  });
});

describe("parseStatement with a stacked layout", () => {
  it("reconciles against a balance summary printed as a list", () => {
    expect(parseOk(buildStackedPages())).toMatchObject({
      cardLastFour: "5678",
      periodStart: "2026-11-17",
      periodEnd: "2026-12-16",
      dueDate: "2027-01-05",
      totalDuePaise: 62_608,
      minimumDuePaise: 20_000,
      ledger: {
        openingPaise: 90_000,
        debitsPaise: 73_208,
        creditsPaise: 100_600,
        closingPaise: 62_608,
      },
      verification: "reconciled",
    });
  });

  it("keeps rows printed across three lines together", () => {
    const { transactions } = parseOk(buildStackedPages());

    expect(transactions.map(rowSummary)).toEqual([
      {
        date: "2026-11-16",
        description: "UPI_SAMPLE RESTAURANT - Ref No: RT0001",
        category: "Miscellaneous Stores",
        amountPaise: 12_500,
        direction: "debit",
        kind: "purchase",
      },
      {
        date: "2026-11-20",
        description: "UPI Fuel Surcharge -000000000001-112026 - Ref No: 00000000000000000000001",
        category: "Service Stations ( with or without ancillary services)",
        amountPaise: 708,
        direction: "debit",
        kind: "fee",
      },
      {
        date: "2026-11-20",
        description: "UPI_SAMPLE FUEL STATION - Ref No: RT0002",
        category: "Service Stations ( with or without ancillary services)",
        amountPaise: 60_000,
        direction: "debit",
        kind: "purchase",
      },
      {
        date: "2026-11-21",
        description: "FUEL SURCHARGE WAIVER - Ref No: 00000000000000000000002",
        category: null,
        amountPaise: 600,
        direction: "credit",
        kind: "reversal",
      },
      {
        date: "2026-11-30",
        description: "PAYMENT RECEIVED BBPS - Ref No: 00000000000000000000003",
        category: null,
        amountPaise: 100_000,
        direction: "credit",
        kind: "payment",
      },
    ]);
  });

  it("refuses an unverified statement with a dated row it cannot read", () => {
    const [first, ...rest] = DEFAULT_STACKED_ROWS;

    expect(parseOk(buildStackedPages({ hasSummaryList: false })).verification).toBe("unverified");
    expect(
      parseStatement(
        buildStackedPages({ hasSummaryList: false, rows: [{ ...first!, amount: "" }, ...rest] }),
      ),
    ).toEqual({ ok: false, error: "unreadableRows" });
  });
});

describe("parseStatement with other documents", () => {
  it("reports missing details for documents that are not card statements", () => {
    const page = {
      number: 1,
      width: 612,
      height: 792,
      items: [{ text: "Savings Account Statement", x: 40, y: 40, width: 120, height: 10 }],
    };

    expect(parseStatement([page])).toEqual({ ok: false, error: "missingDetails" });
    expect(parseStatement([])).toEqual({ ok: false, error: "missingDetails" });
    expect(parseStatement(buildColumnPages({ cardNumber: null }))).toEqual({
      ok: false,
      error: "missingDetails",
    });
  });

  it("turns unexpected input into a failed result instead of throwing", () => {
    const broken = [{ number: 1, width: 1, height: 1, items: null }] as never;

    expect(parseStatement(broken)).toEqual({ ok: false, error: "failed" });
  });
});
