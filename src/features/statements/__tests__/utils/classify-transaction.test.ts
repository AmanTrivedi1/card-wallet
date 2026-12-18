import { classifyTransaction } from "@/features/statements/utils/classify-transaction";

const debit = (description: string, category: string | null = "RETAIL") =>
  classifyTransaction({ description, category, direction: "debit" });
const credit = (description: string, category: string | null = null) =>
  classifyTransaction({ description, category, direction: "credit" });

describe("classifyTransaction", () => {
  it("classifies debits", () => {
    expect(debit("SAMPLE STORE,PUNE")).toBe("purchase");
    expect(debit("IGST ON FEES")).toBe("tax");
    expect(debit("FINANCE CHARGES", null)).toBe("interest");
    expect(debit("EMI 3 OF 6 SAMPLE PHONE")).toBe("emi");
    expect(debit("LATE PAYMENT FEE", null)).toBe("fee");
    expect(debit("PAYMENT REVERSAL", null)).toBe("reversal");
    expect(debit("SAMPLE TAXI SERVICES")).toBe("purchase");
  });

  it("classifies credits and leaves unexplained ones for review", () => {
    expect(credit("MB PAYMENT #SAMPLE1")).toBe("payment");
    expect(credit("CASHBACK FOR OCTOBER")).toBe("cashback");
    expect(credit("FEE REVERSAL")).toBe("reversal");
    expect(credit("SAMPLE STORE REFUND")).toBe("refund");
    expect(credit("SAMPLE STORE,PUNE", "RETAIL")).toBe("refund");
    expect(credit("SAMPLE PAYMENTS PVT LTD")).toBe("unknown");
  });
});
