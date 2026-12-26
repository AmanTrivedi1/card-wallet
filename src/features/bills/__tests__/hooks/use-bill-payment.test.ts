import { useEffect, useState } from "react";
import type { Bill } from "@/features/bills/bill-schedule";
import { useBillPayment } from "@/features/bills/hooks/use-bill-payment";

const mockSetPaid = jest.fn();
jest.mock("@/features/cards/hooks/use-card-mutations", () => ({
  useSetPaidDueDate: () => mockSetPaid,
}));
jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useState: jest.fn(),
  useEffect: jest.fn(),
}));

// Keeps state between calls, so calling the hook again reads like a new render.
let slots: unknown[];
let nextSlot: number;
const startRender = () => {
  nextSlot = 0;
};
const usePayment = () => {
  startRender();
  return useBillPayment();
};
const runEffect = () => jest.mocked(useEffect).mock.lastCall?.[0]();
const settle = () => new Promise(process.nextTick);

const bill = {
  card: { id: "card-1" },
  dueDate: new Date(2026, 11, 29),
  isPaid: false,
} as Bill;

beforeEach(() => {
  jest.useFakeTimers({ doNotFake: ["nextTick"] });
  mockSetPaid.mockReset();
  slots = [];
  jest.mocked(useState).mockImplementation(((initial: unknown) => {
    const slot = nextSlot++;
    if (!(slot in slots)) slots[slot] = initial;
    return [slots[slot], (next: unknown) => (slots[slot] = next)];
  }) as typeof useState);
});
afterEach(() => jest.useRealTimers());

it("asks before saving, and saves nothing when the person cancels", () => {
  usePayment().togglePaid(bill);
  expect(usePayment().sheet).toMatchObject({ bill, isOpen: true, status: "asking" });
  usePayment().sheet.onClose();
  expect(usePayment().sheet.isOpen).toBe(false);
  expect(mockSetPaid).not.toHaveBeenCalled();
});

it("shows paid only after the save, then closes by itself", async () => {
  let finishSaving = () => {};
  mockSetPaid.mockReturnValue(new Promise<void>((resolve) => (finishSaving = resolve)));
  usePayment().togglePaid(bill);
  usePayment().sheet.onConfirm();
  expect(mockSetPaid).toHaveBeenCalledWith("card-1", "2026-12-29");
  expect(usePayment().sheet.status).toBe("saving");

  usePayment().sheet.onConfirm();
  usePayment().sheet.onClose();
  expect(mockSetPaid).toHaveBeenCalledTimes(1);
  expect(usePayment().sheet.isOpen).toBe(true);

  finishSaving();
  await settle();
  expect(usePayment().sheet.status).toBe("saved");
  runEffect();
  jest.runAllTimers();
  expect(usePayment()).toMatchObject({ openBillId: "card-1", sheet: { status: "paid" } });
  runEffect();
  jest.runAllTimers();
  expect(usePayment().openBillId).toBeUndefined();
});

it("keeps the sheet open with a message when the save fails, and allows another try", async () => {
  mockSetPaid.mockRejectedValueOnce(new Error("offline"));
  usePayment().togglePaid(bill);
  usePayment().sheet.onConfirm();
  await settle();
  expect(usePayment().sheet).toMatchObject({ isOpen: true, status: "asking" });
  expect(usePayment().sheet.error).toBeDefined();

  usePayment().sheet.onConfirm();
  await settle();
  expect(usePayment().sheet).toMatchObject({ status: "saved", error: undefined });
});

it("undoes a paid bill without asking and reports a failure", async () => {
  mockSetPaid.mockRejectedValueOnce(new Error("offline"));
  usePayment().togglePaid({ ...bill, isPaid: true });
  expect(usePayment()).toMatchObject({ undoingId: "card-1", sheet: { isOpen: false } });
  await settle();
  expect(mockSetPaid).toHaveBeenCalledWith("card-1", null);
  expect(usePayment().undoingId).toBeNull();
  expect(usePayment().undoError).toBeDefined();
});
