import { useState } from "react";
import { toast } from "@/lib/toast";
import { router, useNavigation } from "expo-router";
import { useSaveExpense } from "@/features/split/expenses/hooks/use-expenses";
import type { PurchaseDraft } from "@/features/split/purchases/utils/card-purchases";
import {
  useExpenseDraft,
  type DraftOptions,
} from "@/features/split/expenses/hooks/use-expense-draft";

const values = { title: "Dinner", amount: "2322", currency: "INR", date: "2026-12-31", note: "" };
const save = jest.fn();
const mockValues = values;

jest.mock("@/features/split/expenses/hooks/use-expenses", () => ({ useSaveExpense: jest.fn() }));
jest.mock("@/lib/toast", () => ({ toast: { add: jest.fn() } }));
jest.mock("react-native", () => ({ Keyboard: { dismiss: jest.fn() } }));
jest.mock("expo-router", () => ({
  router: { dismissTo: jest.fn(), navigate: jest.fn() },
  useNavigation: jest.fn(),
  usePreventRemove: () => jest.fn(),
}));
jest.mock("react-hook-form", () => ({
  useForm: () => ({
    handleSubmit: (submit: (input: object) => unknown) => () => submit(mockValues),
    formState: {},
  }),
  useWatch: () => [mockValues.amount, mockValues.currency],
}));
jest.mock("react", () => ({ ...jest.requireActual("react"), useState: jest.fn() }));

const options: DraftOptions = {
  ledgerId: "group",
  userId: "me",
  members: [
    { id: "me", name: "You" },
    { id: "friend", name: "Asha" },
  ],
  direct: false,
  defaultRule: null,
  lastCurrency: "INR",
  refreshMembers: async () => ({ ids: ["me", "friend"], revision: 1 }),
};
const purchase: PurchaseDraft = {
  source: "purchase",
  values: { title: "Dinner", amount: "2322", currency: "INR", date: "2026-12-31", note: "" },
  category: "dining",
};

// Keeps state between calls, so calling the hook again reads like a new render.
let slots: unknown[];
let nextSlot: number;
const startRender = () => {
  nextSlot = 0;
};
function useRendered(changes: Partial<DraftOptions> = {}) {
  startRender();
  return useExpenseDraft({ ...options, ...changes });
}
const settle = () => new Promise<void>((resolve) => setImmediate(() => resolve()));
const openScreens = (...names: string[]) =>
  jest
    .mocked(useNavigation)
    .mockReturnValue({ getState: () => ({ routes: names.map((name) => ({ name })) }) } as never);
const saveState = (changes: object) =>
  jest
    .mocked(useSaveExpense)
    .mockReturnValue({ save, clearRejection: jest.fn(), rejection: null, ...changes } as never);

beforeEach(() => {
  jest.clearAllMocks();
  slots = [];
  jest.mocked(useState).mockImplementation(((initial: unknown) => {
    const slot = nextSlot++;
    if (!(slot in slots)) slots[slot] = typeof initial === "function" ? initial() : initial;
    return [slots[slot], (next: unknown) => (slots[slot] = next)];
  }) as typeof useState);
  openScreens("split/groups/[groupId]", "split/friends/[friendId]");
  saveState({});
  save.mockResolvedValue("expense");
});

it.each([
  [
    false,
    {
      pathname: "/split/groups/[groupId]",
      params: { groupId: "group", savedExpenseId: "expense" },
    },
  ],
  [
    true,
    {
      pathname: "/split/friends/[friendId]",
      params: { friendId: "friend", savedExpenseId: "expense" },
    },
  ],
])("returns to the open list after saving (direct: %s)", async (direct, list) => {
  useRendered({ direct }).submit();
  await settle();
  expect(jest.mocked(router.dismissTo).mock.calls).toEqual([[list]]);
  expect(router.navigate).not.toHaveBeenCalled();
  expect(toast.add).toHaveBeenCalledWith({ title: "Expense added" });
  expect(useRendered({ direct }).saving).toBe(true);
});

it("clears the chooser behind a list that was not open", async () => {
  openScreens("(tabs)", "split/expenses/choose");
  useRendered().submit();
  await settle();
  expect(router.dismissTo).toHaveBeenCalledWith("/split");
  expect(router.navigate).toHaveBeenCalledWith(
    expect.objectContaining({ pathname: "/split/groups/[groupId]" }),
  );
});

it("stays on the form and resends the same entry after a lost answer", async () => {
  save.mockResolvedValue(undefined);
  useRendered().submit();
  await settle();
  expect(router.dismissTo).not.toHaveBeenCalled();
  expect(toast.add).not.toHaveBeenCalled();

  saveState({ uncertain: true });
  const draft = useRendered();
  expect(draft).toMatchObject({ isLocked: true, isReviewing: false });
  draft.submit();
  await settle();
  expect(save.mock.calls[1][0]).toBe(save.mock.calls[0][0]);
});

it("reviews a card purchase before sharing it", async () => {
  useRendered({ purchase }).submit();
  await settle();
  expect(save).not.toHaveBeenCalled();

  const draft = useRendered({ purchase });
  expect(draft.isReviewing).toBe(true);
  draft.submit();
  await settle();
  expect(save).toHaveBeenCalledTimes(1);
});

it("returns an edited expense to its details", async () => {
  const original = {
    id: "expense",
    revision: 2,
    title: "Dinner",
    type: "purchase",
    occurred_on: "2026-12-31",
    category: "dining",
    note: "",
    method: "equal",
    currency: "INR",
    total_minor: 232200,
    split_expense_payers: [{ member_id: "me", amount_minor: 232200 }],
    split_expense_shares: [
      { member_id: "me", input_units: 1, amount_minor: 116100 },
      { member_id: "friend", input_units: 1, amount_minor: 116100 },
    ],
  } as unknown as DraftOptions["original"];
  useRendered({ original }).submit();
  await settle();
  expect(jest.mocked(router.dismissTo).mock.calls).toEqual([
    [{ pathname: "/split/expenses/[expenseId]", params: { expenseId: "expense" } }],
  ]);
  expect(toast.add).toHaveBeenCalledWith({ title: "Changes saved" });
});

it("saves a receipt at once, because every detail was already shown", async () => {
  useRendered({ purchase: { ...purchase, isChecked: true } }).submit();
  await settle();
  expect(save).toHaveBeenCalledTimes(1);
});
