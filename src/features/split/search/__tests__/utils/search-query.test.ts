import { containsText, lastDayOf, minimumFilter } from "@/features/split/search/utils/search-query";

it("matches typed wildcards as plain characters", () => {
  expect(containsText("Olive")).toBe("%Olive%");
  expect(containsText("50%_a\\b")).toBe("%50\\%\\_a\\\\b%");
  expect(containsText("a*b")).toBe("%a_b%");
});

it("ends a month on its last day", () => {
  expect(lastDayOf("2026-12")).toBe("2026-12-31");
  expect(lastDayOf("2028-02")).toBe("2028-02-29");
});

it("compares a minimum in the units of each currency", () => {
  const filter = minimumFilter(500);
  expect(filter).toMatch(/and\(currency\.in\.\(INR,[A-Z,]+\),total_minor\.gte\.50000\)/);
  expect(filter).toContain("and(currency.in.(JPY,KRW,VND),total_minor.gte.500)");
  expect(filter).toContain("and(currency.in.(BHD,KWD,OMR),total_minor.gte.500000)");
});
