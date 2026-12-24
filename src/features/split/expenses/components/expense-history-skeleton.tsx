import { Card } from "@/components/ui/card";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { ExpenseRowsSkeleton } from "./expense-rows-skeleton";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { ExpenseHistoryRowsSkeleton } from "./expense-history-rows-skeleton";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export function ExpenseHistorySkeleton() {
  return (
    <FormScreen
      sensitive
      action={{ title: messages.viewCurrent, disabled: true, onPress: () => undefined }}
    >
      <ScreenHeader back="/split" title={messages.historyTitle} accent={messages.historyAccent} />
      <SkeletonGroup className="gap-space-md pt-space-md">
        <Card variant="list">
          <ExpenseRowsSkeleton count={1} />
        </Card>
        <ExpenseHistoryRowsSkeleton />
      </SkeletonGroup>
    </FormScreen>
  );
}
