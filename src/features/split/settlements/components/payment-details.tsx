import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { isOutdated } from "@/lib/query-client";
import { Alert, Text, View } from "react-native";
import { formatMoney } from "@/features/split/shared/money";
import { StatusScreen } from "@/components/ui/status-screen";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { receiptTitle } from "@/features/split/settlements/utils/settlements";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { BALANCE_MESSAGES as balances } from "@/features/split/balances/balances.messages";
import { usePayment, useReversePayment } from "@/features/split/settlements/hooks/use-settlements";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";

export type PaymentDetailsProps = { paymentId: string; userId: string };
export function PaymentDetails({ paymentId, userId }: PaymentDetailsProps) {
  useSensitiveScreen();
  const query = usePayment(paymentId);
  const { reverse, canReverse, busy, error } = useReversePayment(paymentId, userId);
  const payment = query.data;
  if (isOutdated(query)) return <StatusScreen loading message={messages.loading} />;
  if (!payment)
    return (
      <StatusScreen
        message={query.isError ? messages.failed : messages.unavailable}
        action={{ label: GROUP_MESSAGES.back, href: "/split" }}
      >
        {query.isError && (
          <Button
            title={balances.retry}
            loading={query.isFetching}
            onPress={() => void query.refetch()}
          />
        )}
      </StatusScreen>
    );
  function confirmReverse() {
    Alert.alert(messages.confirmReverse, messages.reverseHint, [
      { text: messages.cancel, style: "cancel" },
      {
        text: messages.reverse,
        style: "destructive",
        onPress: () => void reverse(),
      },
    ]);
  }
  return (
    <Screen contentClassName="gap-space-md">
      <ExpenseHeading title={messages.prefix} accent={messages.details} />
      {query.isError && (
        <>
          <Notice message={messages.failed} />
          <Button
            variant="link"
            title={balances.retry}
            loading={query.isFetching}
            onPress={() => void query.refetch()}
          />
        </>
      )}
      {error && <Notice message={error} />}
      <View className="gap-space-xs rounded-xl border border-border bg-card p-card">
        <Text className="font-body-semibold text-foreground">{receiptTitle(payment, userId)}</Text>
        <Text className="font-display text-display-md text-foreground">
          {formatMoney(payment.amount_minor, payment.currency)}
        </Text>
        <Text className="font-body text-foreground">
          {payment.group_name ?? balances.direct} · {messages.methods[payment.method]}
        </Text>
        <Text className="font-body text-muted-foreground">
          {new Date(payment.created_at).toLocaleString()}
        </Text>
        <Text className="font-body-semibold text-accent">
          {payment.status === "reversed" ? messages.reversed : messages.saved}
        </Text>
      </View>
      {canReverse && (
        <Button
          title={messages.reverse}
          variant="destructive"
          loading={busy || query.isFetching}
          onPress={confirmReverse}
        />
      )}
    </Screen>
  );
}
