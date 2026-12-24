import { Text } from "react-native";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FormScreen } from "@/components/ui/form-screen";
import { FieldLabel } from "@/components/ui/field-label";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { methodSchema } from "@/features/split/settlements/settlements.schemas";
import { ExpenseRowsSkeleton } from "@/features/split/expenses/components/expense-rows-skeleton";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";

export function PaymentEditorSkeleton() {
  return (
    <FormScreen sensitive contentClassName="gap-space-md" action={{ title: messages.preview }}>
      <ScreenHeader back="/split" title={messages.record} accent={messages.payment} />
      <SkeletonGroup className="gap-space-md">
        <Card className="gap-space-xs">
          <Skeleton text="type-label" className="w-1/2" />
          <Skeleton text="type-amount" className="w-1/2" />
          <Skeleton text="type-description" className="w-3/4" />
        </Card>
        <FieldLabel label={messages.amount} />
        <Skeleton className="h-input" />
        <Card variant="list">
          <ExpenseRowsSkeleton count={methodSchema.options.length} hasDetail={false} />
        </Card>
      </SkeletonGroup>
      <Text className="rounded-md bg-accent/10 p-space-md type-description text-foreground">
        {messages.note}
      </Text>
    </FormScreen>
  );
}
