import { historyEvent } from "@/features/split/expenses/expenses.schemas";
import { describeChanges, groupByDay } from "@/features/split/expenses/utils/expense-history";

function event(index: number, date: Date, changes: unknown = null) {
  return historyEvent.parse({
    id: "10000000-0000-4000-8000-00000000000" + index,
    actor_id: null,
    actor_alias: "Kabir",
    event_type: "expense_edited",
    revision: index,
    created_at: date.toISOString(),
    changes,
  });
}

it("describes each changed field without revealing note text", () => {
  const { changes } = event(1, new Date(2026, 11, 14), {
    total: [150000, 180000],
    category: ["other", "transport"],
    note: true,
    shares: true,
  });
  expect(describeChanges(changes)).toEqual([
    "Amount ₹1,500 → ₹1,800",
    "Category Other → Transport",
    "Note updated",
    "Shares recalculated",
  ]);
  expect(describeChanges(null)).toEqual([]);
});

it("shows a currency change with its old and new amount", () => {
  const { changes } = event(1, new Date(2026, 11, 14), {
    total: [50000, 50000],
    currency: ["INR", "USD"],
  });
  expect(describeChanges(changes)).toEqual(["Amount ₹500 → $500"]);
});

it("groups events by local day in order", () => {
  const days = groupByDay([
    event(3, new Date(2026, 11, 15, 0, 5)),
    event(2, new Date(2026, 11, 14, 23, 55)),
    event(1, new Date(2026, 11, 14, 9)),
  ]);
  expect(days.map((day) => [day.label, day.items.length])).toEqual([
    ["15 Dec 2026", 1],
    ["14 Dec 2026", 2],
  ]);
});
