import { supabase } from "@/lib/supabase";
import { fetchSharedPurchases } from "@/features/split/purchases/services/purchases.service";

jest.mock("@/lib/supabase", () => ({ supabase: { rpc: jest.fn() } }));
const signal = new AbortController().signal;
const shared = {
  source: "a".repeat(64),
  expense_id: "10000000-0000-4000-8000-000000000001",
  title: "Dinner",
  group_name: null,
  share_minor: 0,
  currency: "INR",
  can_open: true,
};
function respond(data: unknown, error: unknown = null) {
  (supabase.rpc as jest.Mock).mockReturnValueOnce({ abortSignal: async () => ({ data, error }) });
}

it("reads the user's shared purchases", async () => {
  respond([shared]);
  await expect(fetchSharedPurchases("user", signal)).resolves.toEqual([shared]);
  expect(supabase.rpc).toHaveBeenCalledWith("split_shared_purchases", { p_user: "user" });
});

it("rejects a failed or malformed answer without exposing the backend message", async () => {
  respond(null, { message: "sensitive" });
  await expect(fetchSharedPurchases("user", signal)).rejects.toThrow(
    "Shared purchases unavailable",
  );
  respond([{ ...shared, source: "short" }]);
  await expect(fetchSharedPurchases("user", signal)).rejects.toThrow();
});
