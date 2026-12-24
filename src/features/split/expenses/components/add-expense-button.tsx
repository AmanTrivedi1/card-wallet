import { router } from "expo-router";
import { Plus } from "lucide-react-native";
import { Button } from "@/components/ui/button";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";

export type AddExpenseButtonProps = {
  params?: { groupId: string } | { friendLedgerId: string };
};

export function AddExpenseButton({ params }: AddExpenseButtonProps) {
  return (
    <Button
      size="small"
      className="absolute right-space-md bottom-space-md shadow-md"
      icon={Plus}
      title={EXPENSE_MESSAGES.add}
      disabled={!params}
      onPress={() => router.navigate({ pathname: "/split/expenses/new", params })}
    />
  );
}
