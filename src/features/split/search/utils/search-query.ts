import { CURRENCIES, currencySchema } from "@/features/split/shared/currencies";

export function containsText(text: string) {
  return "%" + text.replace(/[\\%_]/g, "\\$&").replace(/\*/g, "_") + "%";
}

export function lastDayOf(month: string) {
  const [year, value] = month.split("-").map(Number);
  const day = new Date(Date.UTC(year, value, 0)).getUTCDate();
  return month + "-" + String(day).padStart(2, "0");
}

export function minimumFilter(minimum: number) {
  const codes = currencySchema.options;
  const digits = new Set(codes.map((code) => CURRENCIES[code].digits));
  return Array.from(digits, (places) => {
    const matching = codes.filter((code) => CURRENCIES[code].digits === places);
    return `and(currency.in.(${matching.join(",")}),total_minor.gte.${minimum * 10 ** places})`;
  }).join(",");
}
