import { supabase } from "@/lib/supabase";
import type { Ledger } from "@/features/split/balances/balances.schemas";
import {
  fetchFriendHistory,
  setSimplification,
} from "@/features/split/balances/services/balances.service";

jest.mock("@/lib/supabase", () => ({ supabase: { rpc: jest.fn() } }));
const signal = new AbortController().signal;
const id = "00000000-0000-4000-8000-000000000001";
const row = {
  id,
  title: "Dinner",
  type: "purchase",
  group_name: null,
  occurred_on: "2026-12-22",
  currency: "INR",
  total_minor: 60000,
  category: "dining",
  payer_count: 1,
  payer_id: id,
  payer_name: "Neha",
  debt_minor: -30000,
};
function respond(data: unknown, error: unknown = null) {
  (supabase.rpc as jest.Mock).mockReturnValueOnce({ abortSignal: async () => ({ data, error }) });
}

it("continues after the last expense and keeps who paid and what is owed", async () => {
  respond([row]);
  const cursor = { occurred_on: "2026-12-23", id };
  await expect(fetchFriendHistory("me", "friend", cursor, signal)).resolves.toEqual([row]);
  expect(supabase.rpc).toHaveBeenLastCalledWith("split_friend_history", {
    p_user: "me",
    p_friend: "friend",
    p_date: "2026-12-23",
    p_id: id,
  });
});

it("accepts an expense whose payer deleted their account", async () => {
  const orphan = { ...row, payer_id: null, payer_name: null };
  respond([orphan]);
  await expect(fetchFriendHistory("me", "friend", null, signal)).resolves.toEqual([orphan]);
});

it("rejects rows without the amount between the two people", async () => {
  respond([{ ...row, debt_minor: undefined }]);
  await expect(fetchFriendHistory("me", "friend", null, signal)).rejects.toThrow();
});

it("shows nothing after losing access but reports other failures safely", async () => {
  respond(null, { code: "42501" });
  await expect(fetchFriendHistory("me", "friend", null, signal)).resolves.toEqual([]);
  respond(null, { code: "", message: "sensitive" });
  await expect(fetchFriendHistory("me", "friend", null, signal)).rejects.toThrow(
    "History unavailable",
  );
});

it("reports each simplify refusal and treats a lost answer as unknown", async () => {
  const ledger = { id: "group", revision: 4 } as Ledger;
  respond(null);
  await expect(setSimplification("me", signal, ledger, true)).resolves.toEqual({ ok: true });
  respond(null, { code: "PT409" });
  await expect(setSimplification("me", signal, ledger, true)).resolves.toEqual({
    ok: false,
    error: "changed",
  });
  respond(null, { code: "PT424" });
  await expect(setSimplification("me", signal, ledger, false)).resolves.toEqual({
    ok: false,
    error: "departed",
  });
  respond(null, { code: "", message: "sensitive" });
  await expect(setSimplification("me", signal, ledger, true)).rejects.toThrow("Save failed");
});
