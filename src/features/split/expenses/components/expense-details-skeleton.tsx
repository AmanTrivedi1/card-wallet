import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { ExpenseRowsSkeleton } from "./expense-rows-skeleton";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { SETTLEMENT_MESSAGES } from "@/features/split/settlements/settlements.messages";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export function ExpenseDetailsSkeleton() {
  return (
    <FormScreen
      sensitive
      action={{ title: SETTLEMENT_MESSAGES.settle, disabled: true, onPress: () => undefined }}
      secondaryAction={{ title: messages.editAction, disabled: true, onPress: () => undefined }}
    >
      <ScreenHeader back="/split" title={messages.expense + " "} accent={messages.details} />
      <SkeletonGroup className="gap-space-md pt-space-md">
        <Card className="gap-space-xs">
          <Skeleton text="type-label" className="w-1/3" />
          <Skeleton text="type-amount" className="w-1/2" />
          <Skeleton text="type-row-title" className="w-2/5" />
          <Skeleton text="type-description" className="w-1/3" />
          <View className="flex-row justify-between border-t border-border pt-space-sm">
            <Text className="type-description text-muted-foreground">{messages.yourShare}</Text>
            <Skeleton text="type-strong" className="w-20" />
          </View>
          <View className="flex-row justify-between">
            <Skeleton text="type-description" className="w-1/4" />
            <Skeleton text="type-strong" className="w-20" />
          </View>
        </Card>
        <Skeleton text="type-description" className="w-1/2" />
        <FieldLabel label={messages.payers} />
        <Card variant="list">
          <ExpenseRowsSkeleton count={1} />
        </Card>
        <FieldLabel label={messages.participants} />
        <Card variant="list">
          <ExpenseRowsSkeleton count={2} />
        </Card>
        <Card variant="list">
          <ExpenseRowsSkeleton count={2} />
        </Card>
      </SkeletonGroup>
    </FormScreen>
  );
}
