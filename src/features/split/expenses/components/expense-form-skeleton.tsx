import { View } from "react-native";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { ExpenseRowsSkeleton } from "./expense-rows-skeleton";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { RECURRING_MESSAGES } from "@/features/split/recurring/recurring.messages";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export type ExpenseFormSkeletonProps = {
  isEditing?: boolean;
  isDirect?: boolean;
  hasRepeat?: boolean;
};

export function ExpenseFormSkeleton({
  isEditing = false,
  isDirect = false,
  hasRepeat = true,
}: ExpenseFormSkeletonProps) {
  return (
    <FormScreen
      sensitive
      action={{
        title: isEditing ? messages.reviewChanges : messages.reviewAction,
      }}
    >
      <ScreenHeader
        back="/split"
        title={isEditing ? messages.editTitle : messages.new}
        accent={messages.expense}
      />
      <SkeletonGroup className="gap-space-md pt-space-md">
        {isDirect ? <Skeleton className="h-button rounded-xl" /> : null}
        <View className="gap-space-xs">
          <FieldLabel label={messages.amount} />
          <View className="h-16 items-center justify-center">
            <Skeleton text="type-amount" className="w-1/3" />
          </View>
        </View>
        <View className="gap-space-xs">
          <FieldLabel label={messages.description} />
          <Skeleton className="h-input" />
        </View>
        <FieldLabel label={messages.participants} />
        <Card variant="list">
          <ExpenseRowsSkeleton hasArrow count={2} />
          <ExpenseRowsSkeleton hasArrow count={2} hasDetail={false} />
        </Card>
        <View className="gap-space-xs">
          <FieldLabel label={messages.date} />
          <Skeleton className="h-input" />
        </View>
        {hasRepeat ? (
          <View className="gap-space-xs">
            <FieldLabel label={RECURRING_MESSAGES.repeat} />
            <Skeleton className="h-input" />
          </View>
        ) : null}
        <View className="gap-space-xs">
          <FieldLabel label={messages.note} />
          <Skeleton className="h-20" />
        </View>
      </SkeletonGroup>
    </FormScreen>
  );
}
