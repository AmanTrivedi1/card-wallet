import type { SharedPurchase } from "./purchases.schemas";
import type { AppCategory } from "@/features/statements/statements.types";

export type CardPurchase = {
  /** Private identity, the same after importing the statement again. */
  source: string;
  cardId: string;
  date: string;
  /** Short merchant name. The bank's full text can hold payment references. */
  name: string;
  amountPaise: number;
  category: AppCategory;
  shared: SharedPurchase | null;
};
