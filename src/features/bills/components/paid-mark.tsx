import { useTheme } from "@/theme/use-theme";
import Svg, { Circle, Path } from "react-native-svg";
import { ProgressRing } from "@/components/ui/progress-ring";
import Animated, { useAnimatedProps, type SharedValue } from "react-native-reanimated";

const SIZE = 72;
const CENTER = SIZE / 2;
const TICK_STROKE = 4;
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
  const fillProps = useAnimatedProps(() => ({ opacity: tick.get() }));
  const hintProps = useAnimatedProps(() => ({ opacity: Math.max(0, 1 - progress.get() * 4) }));
  const tickProps = useAnimatedProps(() => ({
    opacity: tick.get() > 0 ? 1 : 0,
    strokeDashoffset: TICK_LENGTH * (1 - tick.get()),
  }));
  const line = {
    d: TICK,
    fill: "none",
    strokeWidth: TICK_STROKE,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const;

  return (
    <ProgressRing size={SIZE} color={colors.success} progress={progress}>
      <Svg width={SIZE} height={SIZE}>
        <AnimatedPath {...line} stroke={colors.mutedForeground} animatedProps={hintProps} />
        <AnimatedCircle
          cx={CENTER}
          cy={CENTER}
          r={CENTER}
          fill={colors.success}
          animatedProps={fillProps}
        />
        <AnimatedPath
          {...line}
          stroke={colors.background}
          strokeDasharray={TICK_LENGTH}
          animatedProps={tickProps}
        />
      </Svg>
    </ProgressRing>
  );
}
