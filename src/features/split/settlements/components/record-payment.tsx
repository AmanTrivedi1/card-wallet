import { useState } from "react";
import { router } from "expo-router";
import { PaymentEditor } from "./payment-editor";
import { PaymentReceipt } from "./payment-receipt";
import { StatusScreen } from "@/components/ui/status-screen";
import { StepTransition } from "@/components/ui/step-transition";
import { PaymentEditorSkeleton } from "./payment-editor-skeleton";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import type { Target } from "@/features/split/settlements/settlements.schemas";
import { BALANCE_MESSAGES as balances } from "@/features/split/balances/balances.messages";
import { useOutstandingPayment } from "@/features/split/settlements/hooks/use-settlements";

export type RecordPaymentProps = { target: Target };
export function RecordPayment({ target }: RecordPaymentProps) {
  const { payment, isPending, isUnavailable, retry } = useOutstandingPayment(target);
  const [receipt, setReceipt] = useState<string | null>(null);
  if (!receipt && isPending) return <PaymentEditorSkeleton />;
  if (!receipt && isUnavailable)
    return (
      <StatusScreen
        message={balances.unavailable}
        action={{ label: GROUP_MESSAGES.back, href: "/split" }}
        onRetry={retry}
      />
    );
  return (
    <StepTransition step={receipt ? 1 : 0}>
      {receipt ? (
        <PaymentReceipt paymentId={receipt} onDone={() => router.back()} />
      ) : (
        <PaymentEditor current={payment} onSaved={setReceipt} />
      )}
    </StepTransition>
  );
}
