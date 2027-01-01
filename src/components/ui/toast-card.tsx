import { useEffect } from "react";
import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { ProgressRing } from "./progress-ring";
import { scheduleOnRN } from "react-native-worklets";
import { Pressable, Text, View } from "react-native";
import { toast, type ToastAction } from "@/lib/toast";
import { CircleCheck, Undo2 } from "lucide-react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import { TOAST_ACTION_TIMEOUT_MS, TOAST_DELAY_MS, TOAST_SLIDE_MS } from "@/theme/motion";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

const RING_SIZE = 44;
const SWIPE_START = 8;
const SWIPE_CLOSE_DISTANCE = 28;
const SWIPE_CLOSE_SPEED = 500;

export type ToastCardProps = {
  title: string;
  action?: ToastAction;
};

export function ToastCard({ title, action }: ToastCardProps) {
  const { colors } = useTheme();
  const timeLeft = useSharedValue(1);
  const offset = useSharedValue(0);
  const isMotionReduced = useReducedMotion();
  const offsetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: offset.get() }] }));

  useEffect(() => {
    if (!action || isMotionReduced) return;
    const countdown = withTiming(0, { duration: TOAST_ACTION_TIMEOUT_MS, easing: Easing.linear });
    timeLeft.set(withDelay(TOAST_DELAY_MS, countdown));
  }, [action, isMotionReduced, timeLeft]);

  const swipeUp = usePanGesture({
    enabled: action !== undefined,
    activeOffsetY: -SWIPE_START,
    onUpdate: ({ translationY }) => offset.set(Math.min(0, translationY)),
    onDeactivate: ({ translationY, velocityY, canceled }) => {
      const isSwipedAway = translationY < -SWIPE_CLOSE_DISTANCE || velocityY < -SWIPE_CLOSE_SPEED;
      if (isSwipedAway && !canceled) scheduleOnRN(toast.close);
      else offset.set(withTiming(0, { duration: TOAST_SLIDE_MS }));
    },
  });

  return (
    <GestureDetector gesture={swipeUp}>
      <Animated.View style={offsetStyle}>
        <Pressable
          accessible={action !== undefined}
          accessibilityRole="button"
          accessibilityLabel={action ? `${title}. ${action.label}` : title}
          className="min-h-button flex-row items-center gap-space-sm rounded-lg border border-border-strong bg-raised px-space-md py-space-sm shadow-md active:bg-card"
          onPress={() => {
            toast.close();
            action?.onPress();
          }}
        >
          <View className="flex-1 gap-space-3xs">
            <Text className="type-strong text-foreground">{title}</Text>
            {action ? (
              <Text className="type-caption text-muted-foreground">{action.label}</Text>
            ) : null}
          </View>
          {action ? (
            <ProgressRing size={RING_SIZE} color={colors.foreground} progress={timeLeft}>
              <Undo2 color={colors.foreground} size={ICON_SIZE.lg} />
            </ProgressRing>
          ) : (
            <CircleCheck color={colors.success} size={ICON_SIZE.xxl} />
          )}
        </Pressable>
      </Animated.View>
    </GestureDetector>
  );
}
