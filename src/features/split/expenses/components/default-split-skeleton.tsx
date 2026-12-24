import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FormScreen } from "@/components/ui/form-screen";
import { formatMoney } from "@/features/split/shared/money";
import { ScreenHeader } from "@/components/ui/screen-header";
import { ExpenseRowsSkeleton } from "./expense-rows-skeleton";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { EXAMPLE_SPLIT } from "@/features/split/expenses/expenses.constants";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export function DefaultSplitSkeleton() {
  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-md"
      action={{ title: messages.defaultAction }}
    >
      <ScreenHeader back="/split" title={messages.defaultTitle} accent={messages.splitTitle} />
      <Text className="type-description text-muted-foreground">{messages.defaultHint}</Text>
      <Text className="text-center type-amount text-foreground">
        {formatMoney(EXAMPLE_SPLIT.totalPaise, EXAMPLE_SPLIT.currency)}
      </Text>
      <SkeletonGroup className="gap-space-md">
        <Skeleton className="h-button rounded-xl" />
        <View>
          <Skeleton text="type-description" />
          <Skeleton text="type-description" className="w-1/2" />
        </View>
        <Card variant="list">
          <ExpenseRowsSkeleton count={2} />
        </Card>
      </SkeletonGroup>
    </FormScreen>
  );
}
