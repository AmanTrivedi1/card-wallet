import { summarizeSpend } from "@/features/statements/utils/statement-spend";
import type { StatementTransaction } from "@/features/statements/statements.types";

const row = (
  kind: StatementTransaction["kind"],
  direction: StatementTransaction["direction"],
  amountPaise: number,
): StatementTransaction => ({
  id: `${kind}-${direction}-${amountPaise}`,
  date: "2026-11-10",
  description: "SAMPLE",
  category: null,
  amountPaise,
  direction,
  kind,
  source: { page: 1, line: 1 },
});

describe("summarizeSpend", () => {
  it("nets refunds against purchases and keeps everything else separate", () => {
    expect(
      summarizeSpend([
        row("purchase", "debit", 2_510_000),
        row("refund", "credit", 50_000),
        row("payment", "credit", 1_000_000),
        row("fee", "debit", 708),
        row("tax", "debit", 127),
        row("interest", "debit", 3_000),
        row("cashback", "credit", 1_500),
        row("emi", "debit", 200_000),
        row("reversal", "credit", 600),
        row("unknown", "credit", 200),
      ]),
    ).toEqual({
      purchasesPaise: 2_510_000,
      refundsPaise: 50_000,
      netSpendPaise: 2_460_000,
      paymentsPaise: 1_000_000,
      chargesPaise: 3_835,
      cashbackPaise: 1_500,
      unclassifiedCount: 1,
    });
  });

  it("is zero for a statement without transactions", () => {
    expect(summarizeSpend([]).netSpendPaise).toBe(0);
  });
});
