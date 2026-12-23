import type { Category } from "./expenses.types";
import { EXPENSE_MESSAGES as messages } from "./expenses.messages";
import {
  Bed,
  Car,
  Shapes,
  ShoppingBag,
  ShoppingCart,
  Ticket,
  Utensils,
  Wifi,
} from "lucide-react-native";

export const CATEGORIES = [
  { key: "dining", icon: Utensils },
  { key: "groceries", icon: ShoppingCart },
  { key: "transport", icon: Car },
  { key: "accommodation", icon: Bed },
  { key: "shopping", icon: ShoppingBag },
  { key: "entertainment", icon: Ticket },
  { key: "utilities", icon: Wifi },
  { key: "other", icon: Shapes },
] as const satisfies readonly { key: Category; icon: typeof Utensils }[];
export const EXAMPLE_SPLIT = { totalPaise: 200_000, currency: "INR" } as const;
export const PAYER_MODES = [
  { value: "single", label: messages.single },
  { value: "multiple", label: messages.multiple },
] as const;
