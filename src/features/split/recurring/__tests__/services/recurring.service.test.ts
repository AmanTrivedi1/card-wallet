import { fetchRecurringBills } from "@/features/split/recurring/services/recurring.service";
import { supabase } from "@/lib/supabase";

jest.mock("@/lib/supabase", () => ({ supabase: { from: jest.fn() } }));
const signal = new AbortController().signal;
const [payer, sharer, other] = [1, 2, 3].map((n) => `10000000-0000-4000-8000-00000000000${n}`);
const row = {
  expense_id: "20000000-0000-4000-8000-000000000001",
  frequency: "monthly",
  anchor_on: "2026-12-05",
  next_on: "2027-01-05",
  split_expenses: {
    title: "Rent",
    total_minor: 2400000,
    currency: "INR",
    category: "accommodation",
    split_expense_payers: [{ member_id: payer }],
    split_expense_shares: [{ member_id: sharer }, { member_id: null }],
  },
  split_ledgers: { name: "Flat", kind: "group" },
};
function respond(data: unknown, error: unknown = null) {
  const query = { abortSignal: async () => ({ data, error }) };
  const chain = Object.assign(query, {
    select: () => chain,
    is: () => chain,
    order: () => chain,
  });
  (supabase.from as jest.Mock).mockReturnValueOnce(chain);
}

it("marks the bills the user pays or owes", async () => {
  for (const [user = "", isMine] of [
    [payer, true],
    [sharer, true],
    [other, false],
  ] as const) {
    respond([row]);
    await expect(fetchRecurringBills(user, signal)).resolves.toEqual([{ ...row, isMine }]);
  }
});

it("fails without exposing the backend message", async () => {
  respond(null, { message: "sensitive" });
  await expect(fetchRecurringBills("", signal)).rejects.toThrow("Recurring bills unavailable");
});
