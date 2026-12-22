import {
  fetchPayment,
  recordPayment,
  reversePayment,
  type PaymentEntry,
} from "@/features/split/settlements/services/settlements.service";
import { supabase } from "@/lib/supabase";

jest.mock("@/lib/supabase", () => ({ supabase: { rpc: jest.fn() } }));
const signal = new AbortController().signal;
const actor = "10000000-0000-4000-8000-000000000001";
const friend = "10000000-0000-4000-8000-000000000002";
const id = "10000000-0000-4000-8000-000000000003";
const entry: PaymentEntry = {
  payment: {
    ledgerId: "10000000-0000-4000-8000-000000000004",
    revision: 2,
    currency: "INR",
    groupName: "Trip",
    friendId: friend,
    name: "Friend",
    amount: -80000,
  },
  amount: 30000,
  method: "cash",
  requestId: "10000000-0000-4000-8000-000000000005",
};
function respond(data: unknown, error: unknown = null) {
  (supabase.rpc as jest.Mock).mockReturnValueOnce({ abortSignal: async () => ({ data, error }) });
}

it("records what the user owes as sent by them", async () => {
  respond(id);
  await expect(recordPayment(actor, entry, signal)).resolves.toEqual({ ok: true, id });
  expect(supabase.rpc).toHaveBeenCalledWith(
    "record_settlement",
    expect.objectContaining({ p_sender: actor, p_recipient: friend, p_amount: 30000 }),
  );
});

it.each([
  ["PT409", "changed"],
  ["23505", "changed"],
  ["42501", "unavailable"],
  ["22023", "invalid"],
  ["23514", "invalid"],
])("reports refusal %s as %s instead of a lost response", async (code, error) => {
  respond(null, { code });
  await expect(recordPayment(actor, entry, signal)).resolves.toEqual({ ok: false, error });
  respond(null, { code });
  await expect(reversePayment(actor, id, signal)).resolves.toEqual({ ok: false, error });
});

it("treats an unknown failure as uncertain without exposing the backend message", async () => {
  respond(null, { code: "", message: "sensitive" });
  await expect(recordPayment(actor, entry, signal)).rejects.toThrow("Payment failed");
  respond(null, { code: "", message: "sensitive" });
  await expect(reversePayment(actor, id, signal)).rejects.toThrow("Reversal failed");
});

it("returns nothing for a payment the user cannot see", async () => {
  respond([]);
  await expect(fetchPayment(actor, id, signal)).resolves.toBeNull();
});
