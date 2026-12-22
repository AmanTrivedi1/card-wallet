import { fetchSpending } from "@/features/split/spending/services/spending.service";
import { supabase } from "@/lib/supabase";

jest.mock("@/lib/supabase", () => ({ supabase: { rpc: jest.fn() } }));
const signal = new AbortController().signal;
const row = {
  ledger_id: "10000000-0000-4000-8000-000000000001",
  month: "2026-12",
  category: "dining",
  currency: "INR",
  total_minor: -300,
  paid_minor: 0,
  share_minor: -100,
};
function respond(data: unknown, error: unknown = null) {
  (supabase.rpc as jest.Mock).mockReturnValueOnce({ abortSignal: async () => ({ data, error }) });
}

it("accepts negative months and rejects failed or malformed answers", async () => {
  respond([row]);
  await expect(fetchSpending("user", signal)).resolves.toEqual([row]);
  expect(supabase.rpc).toHaveBeenCalledWith("split_spending", { p_user: "user" });
  respond(null, { message: "sensitive" });
  await expect(fetchSpending("user", signal)).rejects.toThrow("Shared spending unavailable");
  respond([{ ...row, month: "2026-13" }]);
  await expect(fetchSpending("user", signal)).rejects.toThrow();
});
