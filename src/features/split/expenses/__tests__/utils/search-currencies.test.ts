import { searchCurrencies } from "@/features/split/expenses/utils/search-currencies";

it("finds a currency by code or name", () => {
  expect(searchCurrencies(" usd ")).toEqual(["USD"]);
  expect(searchCurrencies("dirham")).toEqual(["AED"]);
  expect(searchCurrencies("xyz")).toEqual([]);
  expect(searchCurrencies("")[0]).toBe("INR");
});
