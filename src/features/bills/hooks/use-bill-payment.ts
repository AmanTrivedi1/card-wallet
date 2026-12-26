import { toIsoDate } from "@/utils/date";
import { useEffect, useState } from "react";
import type { Bill } from "@/features/bills/bill-schedule";
import { PAID_SHOWN_MS, SAVE_FINISH_MS } from "@/theme/motion";
import { CARD_BILLS_MESSAGES } from "@/features/bills/bills.messages";
import { useSetPaidDueDate } from "@/features/cards/hooks/use-card-mutations";

/** "saved" lasts while the ring and button finish filling. Then "paid" shows the tick. */
export type PaymentStatus = "asking" | "saving" | "saved" | "paid";

export function useBillPayment() {
  const setPaidDueDate = useSetPaidDueDate();
  // The bill outlives isOpen, so the sheet keeps its text while it slides away.
  const [bill, setBill] = useState<Bill | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState<PaymentStatus>("asking");
  const [hasFailed, setHasFailed] = useState(false);
  const [undoingId, setUndoingId] = useState<string | null>(null);
  const [hasUndoFailed, setHasUndoFailed] = useState(false);

  useEffect(() => {
    if (status !== "saved" && status !== "paid") return;
    const timer =
      status === "saved"
        ? setTimeout(() => setStatus("paid"), SAVE_FINISH_MS)
        : setTimeout(() => setIsOpen(false), PAID_SHOWN_MS);
    return () => clearTimeout(timer);
  }, [status]);

  const ask = (next: Bill) => {
    setBill(next);
    setStatus("asking");
    setHasFailed(false);
    setHasUndoFailed(false);
    setIsOpen(true);
  };

  const confirm = async () => {
    if (!bill || status !== "asking") return;
    setHasFailed(false);
    setStatus("saving");
    try {
      await setPaidDueDate(bill.card.id, toIsoDate(bill.dueDate));
      setStatus("saved");
    } catch {
      setHasFailed(true);
      setStatus("asking");
    }
  };

  const undo = async ({ card }: Bill) => {
    if (undoingId) return;
    setHasUndoFailed(false);
    setUndoingId(card.id);
    try {
      await setPaidDueDate(card.id, null);
    } catch {
      setHasUndoFailed(true);
    } finally {
      setUndoingId(null);
    }
  };

  return {
    togglePaid: (next: Bill) => (next.isPaid ? void undo(next) : ask(next)),
    undoingId,
    undoError: hasUndoFailed ? CARD_BILLS_MESSAGES.undoFailed : undefined,
    openBillId: isOpen ? bill?.card.id : undefined,
    sheet: {
      bill,
      isOpen,
      status,
      error: hasFailed ? CARD_BILLS_MESSAGES.payFailed : undefined,
      onConfirm: () => void confirm(),
      onClose: () => {
        if (status !== "saving") setIsOpen(false);
      },
    },
  };
}
