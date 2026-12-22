import { currencySchema, type Currency } from "@/features/split/shared/currencies";
import { formatMoney, parseAmount, toAmountInput } from "@/features/split/shared/money";

it.each<[number, Currency, string]>([
  [402510, "INR", "₹4,025.10"],
  [36000000, "INR", "₹3,60,000"],
  [-5, "INR", "-₹0.05"],
  [36000050, "USD", "$360,000.50"],
  [1500, "JPY", "¥1,500"],
  [1250, "KWD", "KWD 1.250"],
  [0, "AED", "AED 0"],
])("shows %i in %s as %s", (amount, currency, text) => {
  expect(formatMoney(amount, currency)).toBe(text);
});

it.each<[string, Currency, number | null]>([
  [" 0.29 ", "INR", 29],
  ["3600.5", "USD", 360050],
  ["1000000000.00", "INR", 100_000_000_000],
  ["1000000000.01", "INR", null],
  ["1500", "JPY", 1500],
  ["1500.5", "JPY", null],
  ["1.25", "KWD", 1250],
  ["1.2345", "KWD", null],
  ["1e3", "USD", null],
  ["-1", "USD", null],
  ["", "USD", null],
])("reads %s in %s as %s", (text, currency, amount) => {
  expect(parseAmount(text, currency)).toBe(amount);
});

it("reads back every amount it writes into an input", () => {
  for (const currency of currencySchema.options)
    expect(parseAmount(toAmountInput(1005, currency), currency)).toBe(1005);
});
