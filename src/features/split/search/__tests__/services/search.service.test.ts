import { supabase } from "@/lib/supabase";
import { NO_FILTERS } from "@/features/split/search/utils/search-options";
import { searchExpenses } from "@/features/split/search/services/search.service";

jest.mock("@/lib/supabase", () => ({ supabase: { from: jest.fn() } }));
const signal = new AbortController().signal;
const id = "10000000-0000-4000-8000-000000000001";
const METHODS = ["select", "is", "order", "limit", "ilike", "gte", "lte", "eq", "or"] as const;

function respond(data: unknown, error: unknown = null) {
  const query: Record<string, jest.Mock> = {
    abortSignal: jest.fn(async () => ({ data, error })),
  };
  for (const method of METHODS) query[method] = jest.fn(() => query);
  (supabase.from as jest.Mock).mockReturnValueOnce(query);
  return query;
}

it("leaves out deleted expenses and groups, and adds no other filter by default", async () => {
  const query = respond([]);
  await expect(searchExpenses("", NO_FILTERS, null, 30, signal)).resolves.toEqual([]);
  expect(query.is).toHaveBeenCalledWith("deleted_at", null);
  expect(query.is).toHaveBeenCalledWith("split_ledgers.archived_at", null);
  for (const method of ["ilike", "gte", "lte", "eq", "or"])
    expect(query[method]).not.toHaveBeenCalled();
});

const created_at = "2026-02-10T09:30:00.123456+00:00";

it("applies every filter and continues after the last expense", async () => {
  const query = respond([]);
  await searchExpenses(
    "Olive",
    {
      month: "2026-02",
      category: "dining",
      group: id,
      currency: "USD",
      payer: id,
      minimum: 5,
    },
    { id, occurred_on: "2026-02-10", created_at },
    30,
    signal,
  );
  expect(query.ilike).toHaveBeenCalledWith("title", "%Olive%");
  expect(query.gte).toHaveBeenCalledWith("occurred_on", "2026-02-01");
  expect(query.lte).toHaveBeenCalledWith("occurred_on", "2026-02-28");
  expect(query.eq.mock.calls).toEqual([
    ["category", "dining"],
    ["ledger_id", id],
    ["currency", "USD"],
    ["payer.member_id", id],
  ]);
  expect(query.order.mock.calls.map(([column]) => column)).toEqual([
    "occurred_on",
    "created_at",
    "id",
  ]);
  expect(query.or).toHaveBeenCalledTimes(2);
  expect(query.or).toHaveBeenLastCalledWith(
    `occurred_on.lt.2026-02-10,and(occurred_on.eq.2026-02-10,created_at.lt."${created_at}"),and(occurred_on.eq.2026-02-10,created_at.eq."${created_at}",id.lt.${id})`,
  );
});

it("searches outside groups and hides the backend message", async () => {
  const query = respond(null, { message: "sensitive" });
  await expect(
    searchExpenses("", { ...NO_FILTERS, group: "direct" }, null, 30, signal),
  ).rejects.toThrow("Search unavailable");
  expect(query.eq).toHaveBeenCalledWith("split_ledgers.kind", "direct");
});
