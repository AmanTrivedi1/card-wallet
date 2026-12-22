import { searchParams } from "@/features/split/search/search.schemas";
import { describeFilters, NO_FILTERS } from "@/features/split/search/utils/search-options";

const id = "10000000-0000-4000-8000-000000000001";

it("describes only the filters in use", () => {
  const groups = new Map([[id, "Goa"]]);
  const people = new Map([["me", "You"]]);
  expect(describeFilters(NO_FILTERS, groups, people)).toBeNull();
  expect(
    describeFilters(
      {
        month: "2026-12",
        category: "dining",
        group: id,
        currency: null,
        payer: "me",
        minimum: 500,
      },
      groups,
      people,
    ),
  ).toBe("Goa · Dining · December 2026 · Paid by You · From 500");
  expect(describeFilters({ ...NO_FILTERS, group: "direct" }, groups, people)).toBe(
    "Outside groups",
  );
});

it("ignores invalid link values", () => {
  expect(searchParams.parse({ month: "2026-13", group: "x", category: "dining" })).toEqual({
    month: null,
    group: null,
    category: "dining",
    currency: null,
  });
});
