import { z } from "zod";

/** Digits are the decimal places. Keep the codes in sync with the check on `split_expenses`, and the digits with `split_private.money_text`. */
export const CURRENCIES = {
  INR: { name: "Indian rupee", symbol: "₹", digits: 2 },
  USD: { name: "US dollar", symbol: "$", digits: 2 },
  EUR: { name: "Euro", symbol: "€", digits: 2 },
  GBP: { name: "Pound sterling", symbol: "£", digits: 2 },
  AED: { name: "UAE dirham", symbol: "AED", digits: 2 },
  AUD: { name: "Australian dollar", symbol: "A$", digits: 2 },
  BHD: { name: "Bahraini dinar", symbol: "BHD", digits: 3 },
  CAD: { name: "Canadian dollar", symbol: "C$", digits: 2 },
  CHF: { name: "Swiss franc", symbol: "CHF", digits: 2 },
  CNY: { name: "Chinese yuan", symbol: "CN¥", digits: 2 },
  HKD: { name: "Hong Kong dollar", symbol: "HK$", digits: 2 },
  IDR: { name: "Indonesian rupiah", symbol: "Rp", digits: 2 },
  JPY: { name: "Japanese yen", symbol: "¥", digits: 0 },
  KRW: { name: "South Korean won", symbol: "₩", digits: 0 },
  KWD: { name: "Kuwaiti dinar", symbol: "KWD", digits: 3 },
  LKR: { name: "Sri Lankan rupee", symbol: "LKR", digits: 2 },
  MYR: { name: "Malaysian ringgit", symbol: "RM", digits: 2 },
  NPR: { name: "Nepalese rupee", symbol: "NPR", digits: 2 },
  NZD: { name: "New Zealand dollar", symbol: "NZ$", digits: 2 },
  OMR: { name: "Omani rial", symbol: "OMR", digits: 3 },
  QAR: { name: "Qatari riyal", symbol: "QAR", digits: 2 },
  SAR: { name: "Saudi riyal", symbol: "SAR", digits: 2 },
  SGD: { name: "Singapore dollar", symbol: "S$", digits: 2 },
  THB: { name: "Thai baht", symbol: "฿", digits: 2 },
  VND: { name: "Vietnamese dong", symbol: "₫", digits: 0 },
} as const;

export type Currency = keyof typeof CURRENCIES;
// `Object.keys` returns plain strings, so the cast restores the codes listed above.
export const currencySchema = z.enum(Object.keys(CURRENCIES) as [Currency, ...Currency[]]);
