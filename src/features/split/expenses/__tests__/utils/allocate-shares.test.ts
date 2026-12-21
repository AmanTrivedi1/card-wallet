import type { Method } from "@/features/split/expenses/expenses.types";
import {
  allocateShares,
  EQUAL_SPLIT,
  needsReview,
} from "@/features/split/expenses/utils/allocate-shares";
const ids = ["a", "b", "c"];
it("awards remaining paise by member ID regardless of selection order", () => {
  for (const order of [ids, ["c", "b", "a"]]) {
    const { shares } = allocateShares(10000, order, EQUAL_SPLIT);
    expect(Object.fromEntries((shares ?? []).map((s) => [s.id, s.paise]))).toEqual({
      a: 3334,
      b: 3333,
      c: 3333,
    });
  }
});
it("reconciles the dinner fixture with one or two payers", () => {
  const { shares } = allocateShares(360000, ids, EQUAL_SPLIT);
  expect(shares?.map((s, i) => [360000, 0, 0][i] - s.paise)).toEqual([240000, -120000, -120000]);
  expect(shares?.map((s, i) => [240000, 120000, 0][i] - s.paise)).toEqual([120000, 0, -120000]);
});
it.each<[Method, string[], number[]]>([
  ["exact", ["1600", "1100", "900"], [160000, 110000, 90000]],
  ["percent", ["50", "30", "20"], [180000, 108000, 72000]],
  ["shares", ["2", "1", "1"], [180000, 90000, 90000]],
  ["adjust", ["300", "", ""], [140000, 110000, 110000]],
  ["percent", ["0", "99.99", "0.01"], [0, 359964, 36]],
])("matches the %s preview", (method, inputs, expected) => {
  const values = Object.fromEntries(ids.map((id, i) => [id, inputs[i]]));
  expect(allocateShares(360000, ids, { method, values }).shares?.map((s) => s.paise)).toEqual(
    expected,
  );
});
it("uses largest remainder before member ID and handles zero shares", () => {
  expect(
    allocateShares(1, ids, { method: "shares", values: { a: "1", b: "3", c: "0" } }).shares?.map(
      (s) => s.paise,
    ),
  ).toEqual([0, 1, 0]);
});
it.each<[Method, string]>([
  ["exact", "0.999"],
  ["exact", "0.99"],
  ["percent", "99.99"],
  ["percent", "100.001"],
  ["shares", "0"],
  ["shares", "1.5"],
  ["shares", "10001"],
  ["adjust", "1.01"],
  ["adjust", "-1"],
])("rejects %s input %s", (method, value) => {
  expect(allocateShares(100, ids, { method, values: { a: value } }).error).toBeTruthy();
});
it("rejects duplicate participants and flags changed membership even at the same size", () => {
  expect(allocateShares(10, ["a", "a"], EQUAL_SPLIT).error).toBeTruthy();
  const rule = { ...EQUAL_SPLIT, values: { a: "1", b: "1" } };
  expect(needsReview(rule, ["b", "a"])).toBe(false);
  expect(needsReview(rule, ["a", "c"])).toBe(true);
});
