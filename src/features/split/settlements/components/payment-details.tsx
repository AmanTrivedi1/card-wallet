import { useState } from "react";
import { Text } from "react-native";
import { Undo2 } from "lucide-react-native";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { isOutdated } from "@/lib/query-client";
import { RetryNotice } from "@/components/ui/retry-notice";
import { formatMoney } from "@/features/split/shared/money";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import { ScreenHeader } from "@/components/ui/screen-header";
import { StatusScreen } from "@/components/ui/status-screen";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";
import { PaymentDetailsSkeleton } from "./payment-details-skeleton";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { receiptTitle } from "@/features/split/settlements/utils/settlements";
import { BALANCE_MESSAGES as balances } from "@/features/split/balances/balances.messages";
import { usePayment, useReversePayment } from "@/features/split/settlements/hooks/use-settlements";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";

export type PaymentDetailsProps = { paymentId: string; userId: string };
export function PaymentDetails({ paymentId, userId }: PaymentDetailsProps) {
  useSensitiveScreen();
  const query = usePayment(paymentId);
  const { reverse, canReverse, busy, error } = useReversePayment(paymentId, userId);
  const [isConfirming, setIsConfirming] = useState(false);
  const payment = query.data;
  if (isOutdated(query)) return <PaymentDetailsSkeleton />;
  if (!payment)
    return (
      <StatusScreen
        message={query.isError ? messages.failed : messages.unavailable}
        action={{ label: GROUP_MESSAGES.back, href: "/split" }}
        onRetry={query.isError ? () => void query.refetch() : undefined}
        isRetrying={query.isFetching}
      />
    );
  function confirmReverse() {
    setIsConfirming(false);
    void reverse();
  }
  return (
    <Screen contentClassName="gap-space-md">
      <ScreenHeader back="/split" title={messages.prefix} accent={messages.details} />
      {query.isError && (
        <RetryNotice
          message={messages.failed}
          isRetrying={query.isFetching}
          onRetry={() => void query.refetch()}
        />
      )}
      {error && <Notice message={error} />}
      <Card className="gap-space-xs">
        <Text className="type-strong text-foreground">{receiptTitle(payment, userId)}</Text>
        <Text className="type-amount text-foreground">
          {formatMoney(payment.amount_minor, payment.currency)}
        </Text>
        <Text className="type-description text-foreground">
          {payment.group_name ?? balances.direct} · {messages.methods[payment.method]}
        </Text>
        <Text className="type-description text-muted-foreground">
          {new Date(payment.created_at).toLocaleString()}
        </Text>
        <Text className="type-strong text-accent">
          {payment.status === "reversed" ? messages.reversed : messages.saved}
        </Text>
      </Card>
      {canReverse && (
        <Button
          title={messages.reverse}
          variant="destructive"
          loading={busy || query.isFetching}
          onPress={() => setIsConfirming(true)}
        />
      )}
      <ConfirmSheet
        isOpen={isConfirming}
        onClose={() => setIsConfirming(false)}
        onConfirm={confirmReverse}
        icon={Undo2}
        title={messages.reverseTitle}
        accent={messages.reverseAccent}
        message={messages.reverseHint}
        confirmLabel={messages.reverse}
        cancelLabel={messages.cancel}
      />
    </Screen>
  );
}
