import { useLocalSearchParams } from "expo-router";
import { z } from "zod";
import { StatusScreen } from "@/components/ui/status-screen";
import { ExpenseDetails } from "@/features/split/expenses/components/expense-details";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import { useSplitUser } from "@/features/split/shared/use-split-user";

export default function ExpenseScreen() {
  const user = useSplitUser();
  const params = useLocalSearchParams();
  const id = z.uuid().safeParse(params.expenseId);
  if (!user) return null;
  if (!id.success)
    return (
      <StatusScreen
        message={messages.unavailableExpense}
        action={{ label: messages.back, href: "/split" }}
      />
    );
  return <ExpenseDetails key={user.id + id.data} id={id.data} userId={user.id} />;
}
