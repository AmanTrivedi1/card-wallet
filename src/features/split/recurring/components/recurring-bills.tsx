import { cn } from "@/utils/cn";
import { router } from "expo-router";
import { Text, View } from "react-native";
import { RecurringBillRow } from "./recurring-bill-row";
import { FieldLabel } from "@/components/ui/field-label";
import { RetryNotice } from "@/components/ui/retry-notice";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import { useRecurringBills } from "@/features/split/recurring/hooks/use-recurring-bills";
import { RECURRING_MESSAGES as messages } from "@/features/split/recurring/recurring.messages";

export type RecurringBillsProps = { className?: string };

export function RecurringBills({ className }: RecurringBillsProps) {
  const { data: bills, isError, isFetching, refetch } = useRecurringBills();
  if (!isError && !bills?.length) return null;
  return (
    <View className={cn("gap-space-sm", className)}>
      <FieldLabel label={messages.title} />
      {isError && (
        <RetryNotice
          message={messages.loadFailed}
          isRetrying={isFetching}
          onRetry={() => void refetch()}
        />
      )}
      {!!bills?.length && (
        <>
          <ScreenCaptureGuard />
          <View className="rounded-xl border border-border bg-card px-card">
            {bills.map((bill, index) => (
              <RecurringBillRow
                key={bill.expense_id}
                bill={bill}
                hasDivider={index > 0}
                onPress={() =>
                  router.navigate({
                    pathname: "/split/expenses/[expenseId]",
                    params: { expenseId: bill.expense_id },
                  })
                }
              />
            ))}
          </View>
          <Text className="type-description text-muted-foreground">{messages.hint}</Text>
        </>
      )}
    </View>
  );
}
