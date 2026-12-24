import { z } from "zod";
import { Fragment } from "react";
import { useLocalSearchParams } from "expo-router";
import { StatusScreen } from "@/components/ui/status-screen";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { SavedExpense, type SavedExpenseProps } from "./saved-expense";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export type ExpenseRouteProps = Pick<SavedExpenseProps, "skeleton" | "children">;

export function ExpenseRoute({ skeleton, children }: ExpenseRouteProps) {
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
      <SavedExpense id={id.data} userId={user.id} skeleton={skeleton}>
        {children}
      </SavedExpense>
    </Fragment>
  );
}
