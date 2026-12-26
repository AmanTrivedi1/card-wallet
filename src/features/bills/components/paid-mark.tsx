import { View } from "react-native";
import { useTheme } from "@/theme/use-theme";
import Svg, { Circle, Path } from "react-native-svg";
import Animated, { useAnimatedProps, type SharedValue } from "react-native-reanimated";

const SIZE = 72;
const STROKE = 3;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const TICK = "M25 37 l8 8 L48 28";
const TICK_LENGTH = 34;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);

export type PaidMarkProps = {
  /** 0 to 1: how much of the ring is drawn. */
  progress: SharedValue<number>;
  /** 0 to 1: how much of the tick is drawn. */
  tick: SharedValue<number>;
};

export function PaidMark({ progress, tick }: PaidMarkProps) {
  const { colors } = useTheme();
  const ringProps = useAnimatedProps(() => ({
    strokeDashoffset: CIRCUMFERENCE * (1 - progress.get()),
  }));
  const fillProps = useAnimatedProps(() => ({ opacity: tick.get() }));
  const hintProps = useAnimatedProps(() => ({ opacity: Math.max(0, 1 - progress.get() * 4) }));
  const tickProps = useAnimatedProps(() => ({
    opacity: tick.get() > 0 ? 1 : 0,
    strokeDashoffset: TICK_LENGTH * (1 - tick.get()),
  }));
  const center = { cx: SIZE / 2, cy: SIZE / 2, r: RADIUS };
  const line = {
    d: TICK,
    fill: "none",
    strokeWidth: STROKE + 1,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const;

  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={SIZE} height={SIZE}>
        <Circle {...center} fill="none" stroke={colors.trackStrong} strokeWidth={STROKE} />
        <AnimatedPath {...line} stroke={colors.mutedForeground} animatedProps={hintProps} />
        <AnimatedCircle {...center} fill={colors.success} animatedProps={fillProps} />
        <AnimatedCircle
          {...center}
          fill="none"
          stroke={colors.success}
          strokeWidth={STROKE}
          strokeDasharray={CIRCUMFERENCE}
          rotation={-90}
          origin={[SIZE / 2, SIZE / 2]}
          animatedProps={ringProps}
        />
        <AnimatedPath
          {...line}
          stroke={colors.background}
          strokeDasharray={TICK_LENGTH}
          animatedProps={tickProps}
        />
      </Svg>
    </View>
  );
}
