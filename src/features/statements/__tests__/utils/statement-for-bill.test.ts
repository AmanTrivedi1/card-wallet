import { findStatementForBill } from "@/features/statements/utils/statement-history";
import type { SavedStatement } from "@/features/statements/services/statements.service";

jest.mock("@/lib/supabase", () => ({ supabase: {} }));

const saved = (id: string, cardId: string, dueDate: string) =>
  ({ id, cardId, dueDate }) as SavedStatement;

it("matches a card's statement when the bank moved the due date by a few days", () => {
  const statements = [
    saved("other-card", "card-2", "2027-01-01"),
    saved("last-month", "card-1", "2026-12-02"),
    saved("this-month", "card-1", "2026-12-31"),
  ];
  expect(findStatementForBill(statements, "card-1", new Date(2027, 0, 1))?.id).toBe("this-month");
  expect(findStatementForBill(statements, "card-1", new Date(2027, 1, 1))).toBeUndefined();
});
