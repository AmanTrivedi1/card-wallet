import { router } from "expo-router";
import { ActivityIndicator, Text } from "react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { BALANCE_MESSAGES as balances } from "@/features/split/balances/balances.messages";
import { money } from "@/features/split/balances/utils/format-balance";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { ExpenseRow } from "@/features/split/expenses/components/expense-row";
import { usePaymentHistory } from "@/features/split/settlements/hooks/use-settlements";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";
import type { Scope } from "@/features/split/settlements/settlements.schemas";
import { receiptTitle } from "@/features/split/settlements/utils/settlements";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";

export type PaymentHistoryProps = { scope: Scope };
export function PaymentHistory({ scope }: PaymentHistoryProps) {
  useSensitiveScreen();
  const user = useSplitUser();
  const query = usePaymentHistory(scope);
  const payments = query.data?.pages.flat();
  return (
    <Screen contentClassName="gap-4">
      <ExpenseHeading title={messages.prefix} accent={messages.historyAccent} />
      {query.isPending && <ActivityIndicator className="text-accent" />}
      {query.isError && (
        <>
          <Notice message={messages.failed} />
          <Button
            variant="link"
            title={balances.retry}
            loading={query.isFetching}
            onPress={() =>
              void (query.isFetchNextPageError ? query.fetchNextPage() : query.refetch())
            }
          />
        </>
      )}
      {query.isSuccess && !payments?.length && (
        <Text className="font-body text-muted-foreground">{messages.none}</Text>
      )}
      {payments?.map((payment) => (
        <ExpenseRow
          key={payment.id}
          title={receiptTitle(payment, user?.id)}
          detail={[
            payment.group_name ?? balances.direct,
            money(payment.amount_minor, payment.currency),
            new Date(payment.created_at).toLocaleDateString(),
            payment.status === "reversed" ? messages.reversed : null,
          ]
            .filter(Boolean)
            .join(" · ")}
          onPress={() =>
            router.navigate({
              pathname: "/split/settlements/[paymentId]",
              params: { paymentId: payment.id },
            })
          }
        />
      ))}
      {query.hasNextPage && !query.isFetchNextPageError && (
        <Button
          variant="link"
          title={messages.more}
          loading={query.isFetchingNextPage}
          onPress={() => void query.fetchNextPage()}
        />
      )}
    </Screen>
  );
}
