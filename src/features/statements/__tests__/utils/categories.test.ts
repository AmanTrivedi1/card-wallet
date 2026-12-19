import type { StatementTransaction } from "@/features/statements/statements.types";
import {
  isCategorised,
  merchantKey,
  resolveCategory,
  suggestCategory,
  withCategoryOverride,
} from "@/features/statements/utils/categories";

const row = (overrides: Partial<StatementTransaction>): StatementTransaction => ({
  id: "row-1",
  date: "2026-11-10",
  description: "SAMPLE STORE,PUNE",
  category: null,
  amountPaise: 10_000,
  direction: "debit",
  kind: "purchase",
  source: { page: 1, line: 1 },
  ...overrides,
});

describe("merchantKey", () => {
  it.each([
    ["UPI_SAMPLE CAFE IND - Ref No: RT263210419001330000295", "SAMPLE CAFE IND"],
    ["DECATHLON SPORTS INDIA P,BANGALORE", "DECATHLON SPORTS INDIA"],
    ["PAYU*SAMPLE DIGITAL LABS P,AHMEDABAD", "PAYU SAMPLE DIGITAL"],
    ["POS 4421 SAMPLE MART 0012", "SAMPLE MART"],
    ["12345 67890", ""],
  ])("names %p as %p", (description, key) => {
    expect(merchantKey(description)).toBe(key);
  });

  it("gives the same name across statements despite changing references", () => {
    expect(merchantKey("UPI_SAMPLE CAFE IND - Ref No: RT1")).toBe(
      merchantKey("UPI_SAMPLE CAFE IND - Ref No: RT2"),
    );
  });
});

describe("suggestCategory", () => {
  it("prefers merchant keywords, then the bank label, then Other", () => {
    expect(suggestCategory(row({ description: "SWIGGY ORDER", category: "RETAIL STORES" }))).toBe(
      "dining",
    );
    expect(
      suggestCategory(row({ category: "Service Stations ( with or without ancillary services)" })),
    ).toBe("fuel");
    expect(suggestCategory(row({ category: "HOTELS" }))).toBe("travel");
    expect(suggestCategory(row({ category: "Miscellaneous Stores" }))).toBe("shopping");
    expect(suggestCategory(row({ description: "SAMPLE THING", category: null }))).toBe("other");
  });

  it("does not mistake words that merely contain a keyword", () => {
    expect(suggestCategory(row({ description: "SAMPLE AIRTEL STORE" }))).toBe("bills");
    expect(suggestCategory(row({ description: "SAMPLE TAXING SERVICES" }))).toBe("other");
  });
});

describe("resolveCategory", () => {
  const preferences = { "SAMPLE STORE": "entertainment" } as const;

  it("uses the row correction, then the remembered merchant, then the rules", () => {
    expect(resolveCategory(row({ categoryOverride: "travel" }), preferences)).toBe("travel");
    expect(resolveCategory(row({}), preferences)).toBe("entertainment");
    expect(resolveCategory(row({}), {})).toBe("other");
  });

  it("leaves payments, fees and other non-spending rows uncategorised", () => {
    expect(resolveCategory(row({ kind: "payment", direction: "credit" }), preferences)).toBeNull();
    expect(resolveCategory(row({ kind: "fee" }), preferences)).toBeNull();
    expect(isCategorised("refund")).toBe(true);
  });
});

describe("withCategoryOverride", () => {
  const transactions = [row({ id: "a" }), row({ id: "b", categoryOverride: "bills" })];

  it("sets or clears one row and leaves the others alone", () => {
    const set = withCategoryOverride(transactions, "a", "dining");
    expect(set[0]!.categoryOverride).toBe("dining");
    expect(set[1]).toBe(transactions[1]);

    const cleared = withCategoryOverride(transactions, "b", null);
    expect(cleared[1]).not.toHaveProperty("categoryOverride");
    expect(cleared[0]).toBe(transactions[0]);
  });
});
