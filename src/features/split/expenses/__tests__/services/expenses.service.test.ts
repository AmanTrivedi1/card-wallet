import { supabase } from "@/lib/supabase";
import {
  recordRefund,
  saveExpense,
  setExpenseDeleted,
} from "@/features/split/expenses/services/expenses.service";

jest.mock("@/lib/supabase", () => ({ supabase: { rpc: jest.fn() } }));
const signal = new AbortController().signal;
const actor = "10000000-0000-4000-8000-000000000001";
const id = "10000000-0000-4000-8000-000000000002";
const change = { expenseId: id, revision: 2, deleted: true };
const refund = {
  expenseId: id,
  receiverId: actor,
  date: "2026-12-15",
  shares: [{ id: actor, paise: 100 }],
};
function respond(data: unknown, error: unknown = null) {
  (supabase.rpc as jest.Mock).mockReturnValueOnce({ abortSignal: async () => ({ data, error }) });
}

it.each([
  ["PT409", "changed"],
  ["PT412", "outdated"],
  ["PT422", "duplicate"],
  ["PT423", "locked"],
  ["PT424", "departed"],
  ["PT425", "superseded"],
  ["42501", "unavailable"],
  ["22023", "invalid"],
])("reports refusal %s as %s", async (code, error) => {
  respond(null, { code });
  await expect(setExpenseDeleted(actor, "", change, signal)).resolves.toEqual({ ok: false, error });
  respond(null, { code });
  await expect(recordRefund(actor, id, refund, signal)).resolves.toEqual({ ok: false, error });
});

it("treats an unknown failure as uncertain without exposing the backend message", async () => {
  respond(null, { code: "", message: "sensitive" });
  await expect(recordRefund(actor, id, refund, signal)).rejects.toThrow("Save not confirmed");
});

it("sends the wanted state with the version the user saw", async () => {
  respond(null);
  await expect(setExpenseDeleted(actor, "", change, signal)).resolves.toEqual({ ok: true, id });
  expect(supabase.rpc).toHaveBeenCalledWith("set_split_expense_deleted", {
    p_user: actor,
    p_expense: id,
    p_revision: 2,
    p_deleted: true,
  });
});

it("keeps the card source and repeat choice out of the shared details", async () => {
  const draft = {
    ledgerId: id,
    revision: 4,
    type: "purchase",
    method: "equal",
    title: "Dinner",
    totalPaise: 100,
    currency: "INR",
    date: "2026-12-14",
    category: "dining",
    note: "",
    payments: [{ id: actor, paise: 100 }],
    shares: [{ id: actor, input: 1, paise: 100 }],
  } as const;
  const { ledgerId, revision, ...details } = draft;
  const values = {
    p_user: actor,
    p_request: id,
    p_ledger: ledgerId,
    p_revision: revision,
    p_data: details,
  };
  const entry = { ...draft, payments: [...draft.payments], shares: [...draft.shares] };

  respond(id);
  await saveExpense(actor, id, { ...entry, source: "private" }, signal);
  expect(supabase.rpc).toHaveBeenLastCalledWith("save_split_purchase", {
    ...values,
    p_source: "private",
  });
  respond(id);
  await saveExpense(actor, id, entry, signal);
  expect(supabase.rpc).toHaveBeenLastCalledWith("save_split_expense", values);
  respond(id);
  await saveExpense(actor, id, { ...entry, repeat: "monthly" }, signal);
  expect(supabase.rpc).toHaveBeenLastCalledWith("save_split_bill", {
    ...values,
    p_repeat: "monthly",
  });
  respond(id);
  await saveExpense(actor, id, { ...entry, repeat: null }, signal);
  expect(supabase.rpc).toHaveBeenLastCalledWith("save_split_bill", { ...values, p_repeat: null });
});
