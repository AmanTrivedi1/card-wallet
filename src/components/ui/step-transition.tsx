import { STEP_SLIDE_MS } from "@/theme/motion";
import { useState, type PropsWithChildren } from "react";
import Animated, {
  FadeOut,
  LayoutAnimationConfig,
  SlideInLeft,
  SlideInRight,
} from "react-native-reanimated";

const FROM_RIGHT = SlideInRight.duration(STEP_SLIDE_MS);
const FROM_LEFT = SlideInLeft.duration(STEP_SLIDE_MS);
const LEAVE = FadeOut.duration(STEP_SLIDE_MS);

export type StepTransitionProps = PropsWithChildren<{ step: number }>;

export function StepTransition({ step, children }: StepTransitionProps) {
  const [shown, setShown] = useState({ step, isBack: false });
  if (shown.step !== step) setShown({ step, isBack: step < shown.step });

  return (
    <LayoutAnimationConfig skipEntering>
      <Animated.View
        key={step}
        entering={shown.isBack ? FROM_LEFT : FROM_RIGHT}
        exiting={LEAVE}
        style={{ flex: 1 }}
      >
        {children}
      </Animated.View>
    </LayoutAnimationConfig>
  );
}
