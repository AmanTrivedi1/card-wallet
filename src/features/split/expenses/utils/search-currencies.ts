import { CURRENCIES, currencySchema } from "@/features/split/shared/currencies";

export function searchCurrencies(search: string) {
  const text = search.trim().toLowerCase();
  return currencySchema.options.filter((code) =>
    (code + " " + CURRENCIES[code].name).toLowerCase().includes(text),
  );
}
