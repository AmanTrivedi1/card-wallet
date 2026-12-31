import { toast } from "@/lib/toast";
import { router, usePreventRemove } from "expo-router";
import type { PaymentCard } from "@/features/cards/cards.types";
import { useCardForm } from "@/features/cards/hooks/use-card-form";

const mockSave = jest.fn();
const mockAllowLeaving = jest.fn();
let mockIsSubmitting = false;

jest.mock("@/lib/toast", () => ({ toast: { add: jest.fn() } }));
jest.mock("expo-router", () => ({
  router: { back: jest.fn(), replace: jest.fn() },
  usePreventRemove: jest.fn(() => mockAllowLeaving),
}));
jest.mock("react-hook-form", () => ({
  useForm: () => ({
    handleSubmit: (submit: (values: object) => unknown) => () => submit({}),
    formState: { dirtyFields: {}, isSubmitting: mockIsSubmitting },
  }),
  useWatch: () => "",
}));
jest.mock("@/features/cards/hooks/use-cards", () => ({ useCards: () => ({}) }));
jest.mock("@/features/cards/hooks/use-bin-lookup", () => ({ useBinLookup: () => ({}) }));
jest.mock("@/features/cards/hooks/use-card-secrets", () => ({
  useCardSecrets: () => ({ revealSecrets: jest.fn() }),
}));
jest.mock("@/features/cards/hooks/use-card-mutations", () => ({ useSaveCard: () => mockSave }));
jest.mock("@/features/cards/cards.schemas", () => ({
  ...jest.requireActual("@/features/cards/cards.schemas"),
  toCardFormValues: () => ({ dueDay: "" }),
  toPaymentCardInput: () => ({}),
}));
// Exercise the submit handler without mounting a native screen.
jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useRef: (current: unknown) => ({ current }),
  useState: (value: unknown) => [typeof value === "function" ? value() : value, jest.fn()],
  useCallback: (callback: unknown) => callback,
  useEffect: jest.fn(),
}));

const card = { id: "card" } as PaymentCard;
beforeEach(() => {
  jest.clearAllMocks();
  mockIsSubmitting = false;
});

it("blocks Back only while the card is saving", () => {
  useCardForm(card);
  expect(usePreventRemove).toHaveBeenLastCalledWith(false);
  mockIsSubmitting = true;
  useCardForm(card);
  expect(usePreventRemove).toHaveBeenLastCalledWith(true);
});

it("allows leaving before it goes back after an edit", async () => {
  mockSave.mockResolvedValue({ id: "card" });
  await useCardForm(card).submit();
  expect(mockAllowLeaving.mock.invocationCallOrder[0]).toBeLessThan(
    jest.mocked(router.back).mock.invocationCallOrder[0],
  );
  expect(toast.add).toHaveBeenCalledWith({ title: "Card updated" });
});

it("stays on the form when saving fails", async () => {
  mockSave.mockRejectedValue(new Error("Offline"));
  await useCardForm(card).submit();
  expect(router.back).not.toHaveBeenCalled();
  expect(toast.add).not.toHaveBeenCalled();
});
