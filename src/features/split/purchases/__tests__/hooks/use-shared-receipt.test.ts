import { router } from "expo-router";
import { AppState } from "react-native";
import type { PurchaseDraft } from "@/features/split/purchases/utils/card-purchases";
import { hasSharedReceipt } from "@/features/split/purchases/services/receipt.service";
import {
  useOpenSharedReceipt,
  useSharedReceipt,
} from "@/features/split/purchases/hooks/use-shared-receipt";
import {
  currentReceipt,
  findReceiptDraft,
  keepReceiptDraft,
} from "@/features/split/purchases/utils/shared-receipt";

let mockUser: { id: string } | null;
let mockLock: (() => void) | void;
let mockState: unknown[] = [];
let mockSlot = 0;

jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useEffect: (effect: () => (() => void) | void) => {
    mockLock = effect();
  },
  useSyncExternalStore: () => null,
  useState: (initial: unknown) => {
    const slot = mockSlot++;
    if (!(slot in mockState)) mockState[slot] = initial;
    return [mockState[slot], (next: unknown) => (mockState[slot] = next)];
  },
}));
jest.mock("react-native", () => ({
  AppState: { addEventListener: jest.fn(() => ({ remove: jest.fn() })) },
}));
jest.mock("expo-router", () => ({ router: { navigate: jest.fn() } }));
jest.mock("@/features/vault/hooks/use-vault", () => ({
  useVault: () => ({ getVaultKey: jest.fn() }),
}));
jest.mock("@/features/split/shared/use-split-user", () => ({ useSplitUser: () => mockUser }));
jest.mock("@/features/split/purchases/utils/receipt", () => ({
  parseReceipt: () => ({ name: "Tea", amountsPaise: [7_500_000, 500_000], date: "2027-01-01" }),
  receiptSource: () => "receipt",
}));
jest.mock("@/features/split/purchases/hooks/use-card-purchases", () => ({
  useSharedPurchases: () => ({ data: [], isPending: false }),
}));
jest.mock("@/features/split/purchases/services/receipt.service", () => ({
  hasSharedReceipt: jest.fn(),
  readSharedReceipt: jest.fn(async () => []),
}));

const share = () => jest.mocked(hasSharedReceipt).mockReturnValueOnce(true);
const returnToApp = () => jest.mocked(AppState.addEventListener).mock.lastCall?.[1]("active");

beforeEach(() => {
  jest.clearAllMocks();
  mockUser = { id: "alice" };
});
afterEach(() => {
  keepReceiptDraft({} as PurchaseDraft);
  mockLock?.();
});

it("opens a receipt shared while the app was closed", () => {
  share();
  useOpenSharedReceipt();
  expect(router.navigate).toHaveBeenCalledWith("/split/receipt");
});

it("opens a receipt shared while the app was open, and only once", () => {
  useOpenSharedReceipt();
  expect(router.navigate).not.toHaveBeenCalled();
  share();
  returnToApp();
  returnToApp();
  expect(router.navigate).toHaveBeenCalledTimes(1);
});

it("waits for the unlock", () => {
  mockUser = null;
  useOpenSharedReceipt();
  expect(hasSharedReceipt).not.toHaveBeenCalled();
});

it("keeps a receipt that arrived just before the vault locked itself", () => {
  useOpenSharedReceipt();
  share();
  returnToApp();
  mockLock?.();
  useOpenSharedReceipt();
  expect(router.navigate).toHaveBeenCalledTimes(2);
});

it("forgets a receipt that was already shown when the vault locks", () => {
  share();
  useOpenSharedReceipt();
  keepReceiptDraft({} as PurchaseDraft);
  mockLock?.();
  expect(currentReceipt()).toBeNull();
});

it("gives the form the amount that was typed or chosen last", async () => {
  mockState = [];
  const useReceipt = () => {
    mockSlot = 0;
    return useSharedReceipt();
  };
  const useFormAmount = () => {
    useReceipt();
    return findReceiptDraft("receipt")?.values.amount;
  };
  useReceipt();
  await Promise.resolve();
  expect(useFormAmount()).toBe("");

  useReceipt().chooseAmount(500_000);
  expect(useFormAmount()).toBe("5000.00");
  useReceipt().typeAmount("5500");
  expect(useFormAmount()).toBe("5500");
  expect(useReceipt().amountPaise).toBeNull();
  useReceipt().chooseAmount(7_500_000);
  expect(useFormAmount()).toBe("75000.00");
  expect(useReceipt().typedAmount).toBeNull();
});
