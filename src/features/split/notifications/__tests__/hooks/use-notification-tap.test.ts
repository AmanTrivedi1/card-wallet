import { router } from "expo-router";
import { clearLastNotificationResponse } from "expo-notifications";
import { useNotificationTap } from "@/features/split/notifications/hooks/use-notification-tap";

const id = "10000000-0000-4000-8000-000000000001";
let mockUser: { id: string } | null;
let mockTapped: unknown;

jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useEffect: (effect: () => void) => effect(),
}));
jest.mock("expo-router", () => ({ router: { navigate: jest.fn() } }));
jest.mock("expo-notifications", () => ({
  useLastNotificationResponse: () => ({
    notification: { request: { content: { data: mockTapped } } },
  }),
  clearLastNotificationResponse: jest.fn(),
}));
jest.mock("@/features/split/shared/use-split-user", () => ({ useSplitUser: () => mockUser }));

beforeEach(() => {
  jest.clearAllMocks();
  mockUser = { id: "alice" };
});

it.each([
  [{ expenseId: id }, "/split/expenses/[expenseId]"],
  [{ paymentId: id }, "/split/settlements/[paymentId]"],
])("opens what %p is about, once", (tapped, pathname) => {
  mockTapped = tapped;
  useNotificationTap();
  expect(router.navigate).toHaveBeenCalledWith({ pathname, params: tapped });
  expect(clearLastNotificationResponse).toHaveBeenCalledTimes(1);
});

it.each([
  [{ kind: "statement" }, "/statements/email"],
  [{ announcement: "version" }, "/profile"],
])("opens the right screen for %p", (tapped, screen) => {
  mockTapped = tapped;
  useNotificationTap();
  expect(router.navigate).toHaveBeenCalledWith(screen);
});

it("keeps a tap on a locked app until the vault opens", () => {
  mockTapped = { expenseId: id };
  mockUser = null;
  useNotificationTap();
  expect(router.navigate).not.toHaveBeenCalled();
  expect(clearLastNotificationResponse).not.toHaveBeenCalled();
});

it.each([undefined, { kind: "card" }, { expenseId: "../cards/add" }, { announcement: "news" }])(
  "ignores %p",
  (tapped) => {
    mockTapped = tapped;
    useNotificationTap();
    expect(router.navigate).not.toHaveBeenCalled();
  },
);
