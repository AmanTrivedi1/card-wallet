import { StatusScreen } from "@/components/ui/status-screen";
import { LedgerPicker } from "@/features/split/expenses/components/ledger-picker";
import { useSharedReceipt } from "@/features/split/purchases/hooks/use-shared-receipt";
import { ReceiptSummary } from "@/features/split/purchases/components/receipt-summary";
import { PurchaseShared } from "@/features/split/purchases/components/purchase-shared";
import { PURCHASE_MESSAGES as messages } from "@/features/split/purchases/purchases.messages";

export default function ReceiptScreen() {
  const { receipt, source, isLoading, alreadyShared, ...summary } = useSharedReceipt();
  if (isLoading || !receipt || !source)
    return <StatusScreen loading message={messages.readingReceipt} />;
  if (alreadyShared) return <PurchaseShared shared={alreadyShared} />;
  return (
    <LedgerPicker purchase={source}>
      <ReceiptSummary {...summary} date={receipt.date} />
    </LedgerPicker>
  );
}
