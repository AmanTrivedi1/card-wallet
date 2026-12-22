import { Alert, Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { StatusScreen } from "@/components/ui/status-screen";
import { BALANCE_MESSAGES as balances } from "@/features/split/balances/balances.messages";
import { money } from "@/features/split/balances/utils/format-balance";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { usePayment, usePaymentAction } from "@/features/split/settlements/hooks/use-settlements";
import { reversePayment } from "@/features/split/settlements/services/settlements.service";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";
import { receiptTitle } from "@/features/split/settlements/utils/settlements";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";

export type PaymentDetailsProps = { paymentId: string; userId: string };
export function PaymentDetails({ paymentId, userId }: PaymentDetailsProps) {
  useSensitiveScreen();
  const query = usePayment(paymentId);
  const { submit, busy, error } = usePaymentAction();
  const payment = query.data;
  if (query.isPending) return <StatusScreen loading message={messages.loading} />;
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
  const reversed = payment.status === "reversed";
  const canReverse = !reversed && (payment.sender_id === userId || payment.recipient_id === userId);
  function confirmReverse() {
    Alert.alert(messages.confirmReverse, messages.reverseHint, [
      { text: messages.cancel, style: "cancel" },
      {
        text: messages.reverse,
        style: "destructive",
        onPress: () => void submit((user, signal) => reversePayment(user, paymentId, signal)),
      },
    ]);
  }
  return (
    <Screen contentClassName="gap-4">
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
      <View className="gap-2 rounded-xl border border-border bg-card p-4">
        <Text className="font-body-semibold text-foreground">{receiptTitle(payment, userId)}</Text>
        <Text className="font-display text-display-md text-foreground">
          {money(payment.amount_minor, payment.currency)}
        </Text>
        <Text className="font-body text-foreground">
          {payment.group_name ?? balances.direct} · {messages.methods[payment.method]}
        </Text>
        <Text className="font-body text-muted-foreground">
          {new Date(payment.created_at).toLocaleString()}
        </Text>
        <Text className="font-body-semibold text-accent">
          {reversed ? messages.reversed : messages.saved}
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
