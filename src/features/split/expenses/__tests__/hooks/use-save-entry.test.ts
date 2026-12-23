import { supabase } from "@/lib/supabase";
import type { ExpenseDraft } from "@/features/split/expenses/expenses.types";
import { useSaveEntry } from "@/features/split/expenses/hooks/use-save-entry";
import { saveExpense } from "@/features/split/expenses/services/expenses.service";

const mockInvalidate = jest.fn();
const actor = "10000000-0000-4000-8000-000000000001";
const savedId = "10000000-0000-4000-8000-000000000002";
const entry: ExpenseDraft = {
  type: "purchase",
  ledgerId: "10000000-0000-4000-8000-000000000003",
  revision: 2,
  title: "Dinner",
  note: "",
  category: "dining",
  date: "2026-12-01",
  currency: "INR",
  totalPaise: 100,
  method: "equal",
  payments: [{ id: actor, paise: 100 }],
  shares: [{ id: actor, paise: 100, input: 1 }],
};

jest.mock("@/lib/supabase", () => ({ supabase: { rpc: jest.fn() } }));
jest.mock("@/features/split/shared/use-split-user", () => ({
  useSplitUser: () => ({ id: actor }),
}));
jest.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: mockInvalidate }),
}));
jest.mock("expo-crypto", () => ({
  randomUUID: jest
    .fn()
    .mockReturnValueOnce("request-1")
    .mockReturnValueOnce("request-2")
    .mockReturnValueOnce("request-3"),
}));
// Exercise the save handler and its in-flight guard without mounting a native screen.
jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useRef: (current: unknown) => ({ current }),
  useState: (value: unknown) => [value, jest.fn()],
  useEffect: jest.fn(),
}));

it("ignores a second tap and retries a lost response with the original request and revision", async () => {
  const rpc = supabase.rpc as jest.Mock;
  rpc
    .mockReturnValueOnce({
      abortSignal: async () => {
        throw new Error("Response lost");
      },
    })
    .mockReturnValueOnce({ abortSignal: async () => ({ data: savedId, error: null }) });
  const { save } = useSaveEntry(saveExpense);
  const first = save(entry);
  await save(entry);
  await first;
  expect(rpc).toHaveBeenCalledTimes(1);
  expect(mockInvalidate).not.toHaveBeenCalled();
  expect(await save({ ...entry, revision: 3 })).toBe(savedId);
  expect(rpc.mock.calls[1]).toEqual(rpc.mock.calls[0]);
  expect(rpc.mock.calls[1][1]).toMatchObject({
    p_user: actor,
    p_request: "request-1",
    p_revision: 2,
  });
  expect(mockInvalidate).toHaveBeenCalledWith({ queryKey: ["split", actor] });
});

it("starts a new request after the server refuses one", async () => {
  const rpc = supabase.rpc as jest.Mock;
  rpc.mockClear();
  rpc
    .mockReturnValueOnce({ abortSignal: async () => ({ data: null, error: { code: "PT412" } }) })
    .mockReturnValueOnce({ abortSignal: async () => ({ data: savedId, error: null }) });
  const { save } = useSaveEntry(saveExpense);
  expect(await save(entry)).toBeUndefined();
  expect(await save({ ...entry, revision: 3 })).toBe(savedId);
  expect(rpc.mock.calls[1][1].p_revision).toBe(3);
  expect(rpc.mock.calls[1][1].p_request).not.toBe(rpc.mock.calls[0][1].p_request);
});
