import type { Currency } from "@/features/split/shared/currencies";
import type { EXPENSE_MESSAGES } from "./expenses.messages";
import type { Frequency } from "./expenses.schemas";

export type Category = keyof typeof EXPENSE_MESSAGES.categories;
export type Member = { id: string; name: string };
export type Payers =
  { mode: "single"; id: string } | { mode: "multiple"; amounts: Record<string, string> };
export type Payment = { id: string; paise: number };
export type Method = "equal" | "exact" | "percent" | "shares" | "adjust";
export type SplitRule = { method: Method; values: Record<string, string> };
export type Share = Payment & { input: number };
export type ExpenseDraft = {
  ledgerId: string;
  revision: number;
  type: "purchase" | "iou";
  method: Method;
  shares: Share[];
  title: string;
  totalPaise: number;
  currency: Currency;
  date: string;
  category: Category;
  note: string;
  payments: Payment[];
  source?: string;
  repeat?: Frequency | null;
  expenseId?: string;
  expenseRevision?: number;
};
export type RefundDraft = {
  expenseId: string;
  receiverId: string;
  date: string;
  shares: Payment[];
};
