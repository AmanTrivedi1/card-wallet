import { usePaymentAction } from "@/features/split/settlements/hooks/use-settlements";
import type { PaymentResult } from "@/features/split/settlements/services/settlements.service";

const mockInvalidate = jest.fn();
const actor = "10000000-0000-4000-8000-000000000001";

jest.mock("@/lib/supabase", () => ({ supabase: { rpc: jest.fn() } }));
jest.mock("@/features/split/shared/use-split-user", () => ({
  useSplitUser: () => ({ id: actor }),
}));
jest.mock("@tanstack/react-query", () => ({
  ...jest.requireActual("@tanstack/react-query"),
  useQueryClient: () => ({ invalidateQueries: mockInvalidate }),
}));
// Exercise the submit handler and its in-flight guard without mounting a native screen.
jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useRef: (current: unknown) => ({ current }),
  useState: (value: unknown) => [value, jest.fn()],
  useEffect: jest.fn(),
}));

it("ignores a second tap and allows a retry after a lost response", async () => {
  const action = jest
    .fn<Promise<PaymentResult>, [string, AbortSignal]>()
    .mockRejectedValueOnce(new Error("Response lost"))
    .mockResolvedValueOnce({ ok: true, id: "payment" });
  const { submit } = usePaymentAction();
  const first = submit(action);
  await submit(action);
  expect(await first).toBeUndefined();
  expect(action).toHaveBeenCalledTimes(1);
  expect(mockInvalidate).not.toHaveBeenCalled();
  expect(await submit(action)).toBe("payment");
  expect(action).toHaveBeenLastCalledWith(actor, expect.any(AbortSignal));
  expect(mockInvalidate).toHaveBeenCalledWith({ queryKey: ["split", actor] });
});

it("returns no payment and refreshes balances when the server refuses", async () => {
  mockInvalidate.mockClear();
  const { submit } = usePaymentAction();
  expect(await submit(async () => ({ ok: false, error: "changed" }))).toBeUndefined();
  expect(mockInvalidate).toHaveBeenCalledTimes(1);
});
