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
import { EXPENSE_MESSAGES as messages } from "./expenses.messages";
import type { Category } from "./expenses.types";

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
export const PAYER_MODES = [
  { value: "single", label: messages.single },
  { value: "multiple", label: messages.multiple },
] as const;
