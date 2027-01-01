import { View } from "react-native";
import { ToastCard } from "./toast-card";
import { useToastManager } from "@/lib/toast";
import { TOAST_DELAY_MS, TOAST_SLIDE_MS } from "@/theme/motion";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { SlideInUp, SlideOutUp } from "react-native-reanimated";

const SLIDE_IN = SlideInUp.delay(TOAST_DELAY_MS).duration(TOAST_SLIDE_MS);
const SLIDE_OUT = SlideOutUp.duration(TOAST_SLIDE_MS);

export function Toaster() {
  const { toasts } = useToastManager();
  const { top } = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      accessibilityLiveRegion="polite"
      className="absolute inset-x-screen pt-screen-top"
      style={{ top }}
    >
      {toasts.map(({ id, title, action }) => (
        <Animated.View
          key={id}
          pointerEvents={action ? "auto" : "none"}
          entering={SLIDE_IN}
          exiting={SLIDE_OUT}
        >
          <ToastCard title={title} action={action} />
        </Animated.View>
      ))}
    </View>
  );
}
