import type { PurchaseDraft } from "@/features/split/purchases/utils/card-purchases";
import { readSharedReceipt } from "@/features/split/purchases/services/receipt.service";
import {
  currentReceipt,
  findReceiptDraft,
  forgetShownReceipt,
  keepReceiptDraft,
  observeReceipt,
  receiveReceipt,
} from "@/features/split/purchases/utils/shared-receipt";

jest.mock("@/features/split/purchases/services/receipt.service", () => ({
  readSharedReceipt: jest.fn(async () => [{ text: "Paid to", height: 1 }]),
}));

it("reads a shared receipt once, however often its screen opens", async () => {
  const notify = jest.fn();
  const stop = observeReceipt(notify);
  receiveReceipt();
  expect(notify).toHaveBeenCalledTimes(1);
  await expect(currentReceipt()).resolves.toHaveLength(1);
  await expect(currentReceipt()).resolves.toHaveLength(1);
  expect(readSharedReceipt).toHaveBeenCalledTimes(1);
  stop();
});

it("gives the form only the receipt it asked for, and nothing after a lock", () => {
  const draft = { source: "a".repeat(64) } as PurchaseDraft;
  keepReceiptDraft(draft);
  expect(findReceiptDraft(draft.source)).toBe(draft);
  expect(findReceiptDraft("b".repeat(64))).toBeNull();
  forgetShownReceipt();
  expect(findReceiptDraft(draft.source)).toBeNull();
  expect(currentReceipt()).toBeNull();
});
