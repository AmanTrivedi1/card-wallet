import type { ReceiptLine } from "./receipt";
import type { PurchaseDraft } from "./card-purchases";
import { readSharedReceipt } from "@/features/split/purchases/services/receipt.service";

let reading: Promise<ReceiptLine[]> | null = null;
let draft: PurchaseDraft | null = null;
const listeners = new Set<() => void>();

export function observeReceipt(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function currentReceipt() {
  return reading;
}

export function receiveReceipt() {
  draft = null;
  reading = readSharedReceipt();
  listeners.forEach((listener) => listener());
}

export function keepReceiptDraft(next: PurchaseDraft) {
  draft = next;
}

export function findReceiptDraft(source: unknown) {
  return draft?.source === source ? draft : null;
}

/** A receipt can arrive just before the vault locks itself. It stays until it has been shown. */
export function forgetShownReceipt() {
  if (!draft) return;
  reading = null;
  draft = null;
}
