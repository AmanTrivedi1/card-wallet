import { BackHandler } from "react-native";
import { useIsFocused } from "expo-router";
import { useHardwareBack } from "@/lib/use-hardware-back";

let cleanUp: (() => void) | undefined;
jest.mock("expo-router", () => ({ useIsFocused: jest.fn() }));
jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useEffect: (effect: () => (() => void) | undefined) => {
    cleanUp = effect();
  },
  useEffectEvent: (callback: () => void) => callback,
}));

const remove = jest.fn();
const listen = jest.spyOn(BackHandler, "addEventListener").mockReturnValue({ remove });

beforeEach(() => jest.clearAllMocks());

it("leaves Back alone when inactive or when another screen is in front", () => {
  jest.mocked(useIsFocused).mockReturnValue(true);
  useHardwareBack(false, jest.fn());
  jest.mocked(useIsFocused).mockReturnValue(false);
  useHardwareBack(true, jest.fn());
  expect(listen).not.toHaveBeenCalled();
});

it("handles Back once while active, then stops listening", () => {
  const onBack = jest.fn();
  jest.mocked(useIsFocused).mockReturnValue(true);
  useHardwareBack(true, onBack);
  const [, handler] = listen.mock.calls[0]!;
  expect((handler as () => unknown)()).toBe(true);
  expect(onBack).toHaveBeenCalledTimes(1);
  cleanUp?.();
  expect(remove).toHaveBeenCalledTimes(1);
});
