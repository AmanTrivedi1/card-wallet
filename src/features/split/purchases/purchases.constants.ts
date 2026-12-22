import type { Category } from "@/features/split/expenses/expenses.types";
import type { AppCategory } from "@/features/statements/statements.types";

export const SPLIT_CATEGORIES: Record<AppCategory, Category> = {
  dining: "dining",
  shopping: "shopping",
  travel: "transport",
  fuel: "transport",
  bills: "utilities",
  entertainment: "entertainment",
  other: "other",
};
