import { toast } from "@/lib/toast";
import { ToastCard } from "@/components/ui/toast-card";
import { usePanGesture } from "react-native-gesture-handler";
import { useReducedMotion, withDelay } from "react-native-reanimated";

jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useEffect: (effect: () => void) => effect(),
}));
jest.mock("lucide-react-native", () => ({}));
jest.mock("@/components/ui/progress-ring", () => ({}));
jest.mock("@/lib/toast", () => ({ toast: { close: jest.fn() } }));
jest.mock("@/theme/use-theme", () => ({ useTheme: () => ({ colors: {} }) }));
jest.mock("react-native-worklets", () => ({ scheduleOnRN: (run: () => void) => run() }));
jest.mock("react-native-gesture-handler", () => ({ usePanGesture: jest.fn() }));
jest.mock("react-native-reanimated", () => ({
  __esModule: true,
  default: {},
  Easing: {},
  useAnimatedStyle: jest.fn(),
  useReducedMotion: jest.fn(),
  useSharedValue: () => ({ set: jest.fn() }),
  withDelay: jest.fn(),
  withTiming: jest.fn(),
}));

const undo = jest.fn();
const show = () =>
  ToastCard({ title: "Statement hidden", action: { label: "Tap to undo", onPress: undo } });
const release = (translationY: number, velocityY = 0, canceled = false) => {
  show();
  const swipe = jest.mocked(usePanGesture).mock.lastCall?.[0] as {
    onDeactivate: (event: object) => void;
  };
  swipe.onDeactivate({ translationY, velocityY, canceled });
};

beforeEach(() => jest.clearAllMocks());

it("undoes and closes on a tap", () => {
  show().props.children.props.children.props.onPress();
  expect(undo).toHaveBeenCalledTimes(1);
  expect(toast.close).toHaveBeenCalledTimes(1);
});

it.each([
  ["a long swipe up", -60, 0, false, 1],
  ["a short, fast flick up", -12, -900, false, 1],
  ["a half swipe", -20, 0, false, 0],
  ["a swipe down", 40, 300, false, 0],
  ["an interrupted swipe", -60, 0, true, 0],
])("after %s", (_, distance, speed, canceled, closed) => {
  release(distance, speed, canceled);
  expect(toast.close).toHaveBeenCalledTimes(closed);
  expect(undo).not.toHaveBeenCalled();
});

it("keeps the ring still when the phone has animations turned off", () => {
  jest.mocked(useReducedMotion).mockReturnValueOnce(true);
  show();
  expect(withDelay).not.toHaveBeenCalled();
});

it("only tells what happened when there is nothing to undo", () => {
  ToastCard({ title: "Card updated" });
  expect(usePanGesture).toHaveBeenCalledWith(expect.objectContaining({ enabled: false }));
  expect(withDelay).not.toHaveBeenCalled();
});
