import { AppState } from "react-native";
import { getPushToken } from "@/lib/notifications";
import { usePushRegistration } from "@/features/split/notifications/hooks/use-push-registration";
import { registerPushDevice } from "@/features/split/notifications/services/push-devices.service";

let mockUser: { id: string } | null;
let cleanUp: (() => void) | undefined;
let returnToApp: () => void;

jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useEffect: (effect: () => (() => void) | undefined) => {
    cleanUp = effect();
  },
}));
jest.mock("@/lib/notifications", () => ({ getPushToken: jest.fn() }));
jest.mock("@/features/split/shared/use-split-user", () => ({ useSplitUser: () => mockUser }));
jest.mock("@/features/split/notifications/services/push-devices.service", () => ({
  registerPushDevice: jest.fn(),
}));

const remove = jest.fn();
const settle = () => new Promise<void>((resolve) => setImmediate(resolve));

beforeEach(() => {
  jest.clearAllMocks();
  mockUser = { id: "alice" };
  jest.mocked(getPushToken).mockResolvedValue("token");
  jest.mocked(registerPushDevice).mockResolvedValue(undefined);
  jest.spyOn(AppState, "addEventListener").mockImplementation((_, listener) => {
    returnToApp = () => listener("active");
    return { remove } as never;
  });
});

it("registers the phone once for the unlocked user", async () => {
  usePushRegistration();
  await settle();
  returnToApp();
  await settle();
  expect(registerPushDevice).toHaveBeenCalledTimes(1);
  expect(registerPushDevice).toHaveBeenCalledWith("alice", "token", expect.anything());
});

it("does nothing while locked or signed out", () => {
  mockUser = null;
  usePushRegistration();
  expect(getPushToken).not.toHaveBeenCalled();
});

it("tries again on the next return after a failure or a missing permission", async () => {
  jest.mocked(getPushToken).mockRejectedValueOnce(new Error("no Firebase"));
  usePushRegistration();
  await settle();
  jest.mocked(getPushToken).mockResolvedValueOnce(null);
  returnToApp();
  await settle();
  expect(registerPushDevice).not.toHaveBeenCalled();
  returnToApp();
  await settle();
  expect(registerPushDevice).toHaveBeenCalledTimes(1);
});

it("drops a token that arrives after the user locked or signed out", async () => {
  usePushRegistration();
  cleanUp?.();
  await settle();
  expect(registerPushDevice).not.toHaveBeenCalled();
  expect(remove).toHaveBeenCalledTimes(1);
});
