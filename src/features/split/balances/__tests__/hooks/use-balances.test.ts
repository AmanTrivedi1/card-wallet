import { useQuery } from "@tanstack/react-query";
import { useSettledStatus } from "@/features/split/balances/hooks/use-balances";

jest.mock("@/lib/supabase", () => ({ supabase: { rpc: jest.fn() } }));
jest.mock("@/features/split/shared/use-split-user", () => ({ useSplitUser: () => ({ id: "a" }) }));
jest.mock("@tanstack/react-query", () => ({
  ...jest.requireActual("@tanstack/react-query"),
  useQuery: jest.fn(),
}));

const members = [
  { id: "a", net: 50 },
  { id: "b", net: -50 },
  { id: "c", net: 0 },
];
const ledger = { members, debts: [{ from: "b", to: "a", amount: 50 }], available: true };
const groups = new Map([
  ["open", [{ ledger }]],
  ["even", [{ ledger: { ...ledger, members: [{ id: "a", net: 0 }], debts: [] } }]],
]);

function useStatus(query: object, groupId: string, memberId?: string) {
  (useQuery as jest.Mock).mockReturnValueOnce({ isStale: false, isFetching: false, ...query });
  return useSettledStatus(groupId, memberId).status;
}

it("never calls a group settled before its balances are known", () => {
  expect(useStatus({ isFetching: true }, "open")).toBe("loading");
  expect(useStatus({ isError: true }, "open")).toBe("unavailable");
  const outdated = { data: { groups }, isStale: true, isFetchedAfterMount: false };
  expect(useStatus({ ...outdated, isFetching: true }, "even")).toBe("loading");
});

it("checks the whole group or one person", () => {
  expect(useStatus({ data: { groups } }, "open")).toBe("open");
  expect(useStatus({ data: { groups } }, "open", "b")).toBe("open");
  expect(useStatus({ data: { groups } }, "open", "c")).toBe("settled");
  expect(useStatus({ data: { groups } }, "even")).toBe("settled");
});
