import { groupByDate } from "@/features/analytics/utils/group-by-date";
import { transaction } from "@/features/analytics/__tests__/fixtures/analytics.fixture";

describe("groupByDate", () => {
  it("sorts newest first with one heading per date", () => {
    const items = groupByDate([
      transaction({ id: "a", date: "2026-11-25" }),
      transaction({ id: "b", date: "2026-11-28" }),
      transaction({ id: "c", date: "2026-11-28" }),
    ]);

    expect(items.map((item) => (item.type === "date" ? item.date : item.transaction.id))).toEqual([
      "2026-11-28",
      "b",
      "c",
      "2026-11-25",
      "a",
    ]);
  });
});
