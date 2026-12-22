import { router } from "expo-router";
import { Plus } from "lucide-react-native";
import { Button } from "@/components/ui/button";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";

export type AddExpenseButtonProps = {
  /** The group or friend the new expense starts with. */
  params: { groupId: string } | { friendLedgerId: string };
};

/** Floats over the bottom corner of a group or friend screen. */
export function AddExpenseButton({ params }: AddExpenseButtonProps) {
  return (
    <Button
      className="absolute right-4 bottom-4 h-12 px-5 shadow-md"
      icon={Plus}
      title={EXPENSE_MESSAGES.add}
      onPress={() => router.navigate({ pathname: "/split/expenses/new", params })}
    />
  );
}
