import { MAX_AMOUNT_PAISE } from "@/features/statements/statements.constants";
import {
  findAmounts,
  formatPaise,
  parseAmountToPaise,
  parseSignedAmount,
  toBalancePaise,
} from "@/features/statements/utils/money";

describe("parseAmountToPaise", () => {
  it.each([
    ["0.00", 0],
    ["2.00", 200],
    ["1,299.00", 129_900],
    ["1,20,000.50", 12_000_050],
    ["120,000.99", 12_000_099],
    [" 18062.61 ", 1_806_261],
  ])("reads %s as %i paise", (text, paise) => {
    expect(parseAmountToPaise(text)).toBe(paise);
  });

  it.each(["", "12", "1.2", "1,2,3.00", "-5.00", "1,299.00 Dr", "abc", "1e5.00"])(
    "rejects %p",
    (text) => {
      expect(parseAmountToPaise(text)).toBeNull();
    },
  );

  it("rejects amounts above the safety limit", () => {
    expect(parseAmountToPaise(`${MAX_AMOUNT_PAISE / 100 + 1}.00`)).toBeNull();
  });
});

describe("formatPaise", () => {
  it("formats rupees with Indian grouping", () => {
    expect(formatPaise(12_000_050)).toMatch(/1,20,000\.50/);
  });
});

describe("parseSignedAmount", () => {
  it.each([
    ["1,299.00 Dr", { paise: 129_900, side: "debit" }],
    ["2.00 Cr", { paise: 200, side: "credit" }],
    ["2.00 CR", { paise: 200, side: "credit" }],
    ["-500.00", { paise: 50_000, side: "credit" }],
    ["500.00-", { paise: 50_000, side: "credit" }],
    ["₹ 75.25", { paise: 7_525, side: null }],
    ["Rs. 10.00", { paise: 1_000, side: null }],
  ])("reads %p", (text, expected) => {
    expect(parseSignedAmount(text)).toEqual(expected);
  });

  it("rejects text that is not a single amount", () => {
    expect(parseSignedAmount("1,299.00 Draft")).toBeNull();
    expect(parseSignedAmount("SAMPLE 1.00")).toBeNull();
  });
});

describe("findAmounts", () => {
  it("finds every amount in order, with markers, ignoring dates and words", () => {
    expect(findAmounts("16,763.61 Dr 18,062.61 2.00 1,301.00 0.00 0.00 0.00 note")).toEqual([
      { paise: 1_676_361, side: "debit" },
      { paise: 1_806_261, side: null },
      { paise: 200, side: null },
      { paise: 130_100, side: null },
      { paise: 0, side: null },
      { paise: 0, side: null },
      { paise: 0, side: null },
    ]);
    expect(findAmounts("Statement Period 09/11/2026 - 07/12/2026")).toEqual([]);
  });

  it("turns credit balances into negative balances", () => {
    expect(toBalancePaise({ paise: 500, side: "credit" })).toBe(-500);
    expect(toBalancePaise({ paise: 500, side: null })).toBe(500);
  });
});
