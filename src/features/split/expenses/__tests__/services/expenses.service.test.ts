import {
  recordRefund,
  setExpenseDeleted,
} from "@/features/split/expenses/services/expenses.service";
import { supabase } from "@/lib/supabase";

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
  ["PT423", "locked"],
  ["PT424", "departed"],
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
