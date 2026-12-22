import { useLocalSearchParams } from "expo-router";
import { Fragment, type ReactNode } from "react";
import { z } from "zod";
import { StatusScreen } from "@/components/ui/status-screen";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { SavedExpense, type SavedExpenseView } from "./saved-expense";

export type ExpenseRouteProps = { children: (view: SavedExpenseView) => ReactNode };

export function ExpenseRoute({ children }: ExpenseRouteProps) {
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
  return (
    <Fragment key={user.id + id.data}>
      <SavedExpense id={id.data} userId={user.id}>
        {children}
      </SavedExpense>
    </Fragment>
  );
}
