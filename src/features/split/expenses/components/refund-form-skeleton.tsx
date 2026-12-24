import { Text } from "react-native";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { ExpenseRowsSkeleton } from "./expense-rows-skeleton";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { FieldSkeleton } from "@/components/ui/field-skeleton";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export function RefundFormSkeleton() {
  return (
    <FormScreen sensitive contentClassName="gap-space-md" action={{ title: messages.recordRefund }}>
      <ScreenHeader back="/split" title={messages.refundTitle} accent={messages.refundAccent} />
      <SkeletonGroup className="gap-space-md">
        <FieldLabel label={messages.original} />
        <Card variant="list">
          <ExpenseRowsSkeleton count={1} />
        </Card>
        <FieldSkeleton label={messages.refunded} />
        <Skeleton text="type-description" className="w-1/2" />
        <FieldLabel label={messages.receiver} />
        <Card variant="list">
          <ExpenseRowsSkeleton count={2} hasDetail={false} />
        </Card>
      </SkeletonGroup>
      <Text className="rounded-lg bg-accent/10 p-space-md type-description text-foreground">
        {messages.refundNote}
      </Text>
    </FormScreen>
  );
}
