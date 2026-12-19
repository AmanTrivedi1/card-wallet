import {
  CalendarClock,
  CircleHelp,
  Clapperboard,
  Fuel,
  Gift,
  Landmark,
  Percent,
  Plane,
  Receipt,
  RotateCcw,
  ShoppingBag,
  Tag,
  Undo2,
  Utensils,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react-native";
import type { AppCategory, TransactionKind } from "@/features/statements/statements.types";

export const CATEGORY_ICONS: Record<AppCategory, LucideIcon> = {
  dining: Utensils,
  shopping: ShoppingBag,
  travel: Plane,
  fuel: Fuel,
  bills: Zap,
  entertainment: Clapperboard,
  other: Tag,
};

export const KIND_ICONS: Record<TransactionKind, LucideIcon> = {
  purchase: ShoppingBag,
  refund: Undo2,
  payment: Wallet,
  fee: Receipt,
  emi: CalendarClock,
  cashback: Gift,
  interest: Percent,
  tax: Landmark,
  reversal: RotateCcw,
  unknown: CircleHelp,
};
