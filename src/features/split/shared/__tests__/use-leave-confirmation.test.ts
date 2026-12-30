import { useState } from "react";
import { useLeaveConfirmation } from "@/features/split/shared/use-leave-confirmation";

jest.mock("react", () => ({ ...jest.requireActual("react"), useState: jest.fn() }));

// Keeps state between calls, so calling the hook again reads like a new render.
let slots: unknown[];
let nextSlot: number;
const startRender = () => {
  nextSlot = 0;
};
const useRendered = () => {
  startRender();
  return useLeaveConfirmation();
};
beforeEach(() => {
  slots = [];
  jest.mocked(useState).mockImplementation(((initial: unknown) => {
    const slot = nextSlot++;
    if (!(slot in slots)) slots[slot] = initial;
    return [slots[slot], (next: unknown) => (slots[slot] = next)];
  }) as typeof useState);
});

it("stays on the screen when the person cancels", () => {
  const repeat = jest.fn();
  useRendered().askToLeave({ repeat });
  expect(useRendered().leaveSheet.isOpen).toBe(true);
  useRendered().leaveSheet.onClose();
  expect(useRendered()).toMatchObject({ isLeaving: false, leaveSheet: { isOpen: false } });
  expect(repeat).not.toHaveBeenCalled();
});

it("repeats the blocked navigation once after confirming", () => {
  const repeat = jest.fn();
  useRendered().askToLeave({ repeat });
  useRendered().leaveSheet.onConfirm();
  expect(repeat).toHaveBeenCalledTimes(1);
  expect(useRendered()).toMatchObject({ isLeaving: true, leaveSheet: { isOpen: false } });
});
