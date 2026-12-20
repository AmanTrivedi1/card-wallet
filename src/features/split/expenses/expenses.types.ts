import type { EXPENSE_MESSAGES } from "./expenses.messages";

export type Category = keyof typeof EXPENSE_MESSAGES.categories;
export type Member = { id: string; name: string };
export type Payers =
  { mode: "single"; id: string } | { mode: "multiple"; amounts: Record<string, string> };
export type Payment = { id: string; paise: number };
export type ExpenseDraft = {
  ledgerId: string;
  title: string;
  totalPaise: number;
  currency: "INR";
  date: string;
  category: Category;
  note: string;
  participantIds: string[];
  payments: Payment[];
};
