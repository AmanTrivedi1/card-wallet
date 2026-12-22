import { router } from "expo-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { StatusScreen } from "@/components/ui/status-screen";
import { BALANCE_MESSAGES as balances } from "@/features/split/balances/balances.messages";
import { useBalances } from "@/features/split/balances/hooks/use-balances";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import type { Target } from "@/features/split/settlements/settlements.schemas";
import { outstandingPayments } from "@/features/split/settlements/utils/settlements";
import { PaymentEditor } from "./payment-editor";
import { PaymentReceipt } from "./payment-receipt";

export type RecordPaymentProps = { target: Target };
export function RecordPayment({ target }: RecordPaymentProps) {
  const query = useBalances();
  const [receipt, setReceipt] = useState<string | null>(null);
  const payment =
    query.data &&
    outstandingPayments(query.data.friends, { friendId: target.friendId }).find(
      (row) => row.ledgerId === target.ledgerId && row.currency === target.currency,
    );
  if (receipt) return <PaymentReceipt paymentId={receipt} onDone={() => router.back()} />;
  if (query.isPending) return <StatusScreen loading message={balances.loading} />;
  if (!query.data)
    return (
      <StatusScreen
        message={balances.unavailable}
        action={{ label: GROUP_MESSAGES.back, href: "/split" }}
      >
        <Button title={balances.retry} onPress={() => void query.refetch()} />
      </StatusScreen>
    );
  return <PaymentEditor current={payment} onSaved={setReceipt} />;
}
