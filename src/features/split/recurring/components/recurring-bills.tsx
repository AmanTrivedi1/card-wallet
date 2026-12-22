import { router } from "expo-router";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { Notice } from "@/components/ui/notice";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import { useRecurringBills } from "@/features/split/recurring/hooks/use-recurring-bills";
import { RECURRING_MESSAGES as messages } from "@/features/split/recurring/recurring.messages";
import { cn } from "@/utils/cn";
import { RecurringBillRow } from "./recurring-bill-row";

export type RecurringBillsProps = { className?: string };

export function RecurringBills({ className }: RecurringBillsProps) {
  const { data: bills, isError, isFetching, refetch } = useRecurringBills();
  if (!isError && !bills?.length) return null;
  return (
    <View className={cn("gap-3", className)}>
      <FieldLabel label={messages.title} />
      {isError && (
        <>
          <Notice message={messages.loadFailed} />
          <Button
            variant="link"
            title={messages.retry}
            loading={isFetching}
            onPress={() => void refetch()}
          />
        </>
      )}
      {!!bills?.length && (
        <>
          <ScreenCaptureGuard />
          <View className="rounded-xl border border-border bg-card px-4">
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
          <Text className="font-body text-sm text-muted-foreground">{messages.hint}</Text>
        </>
      )}
    </View>
  );
}
