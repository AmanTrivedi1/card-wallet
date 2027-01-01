import { View } from "react-native";
import type { ReactNode } from "react";
import { useTheme } from "@/theme/use-theme";
import Svg, { Circle } from "react-native-svg";
import Animated, { useAnimatedProps, type SharedValue } from "react-native-reanimated";

const STROKE = 3;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export type ProgressRingProps = {
  size: number;
  color: string;
  progress: SharedValue<number>;
  children: ReactNode;
};

export function ProgressRing({ size, color, progress, children }: ProgressRingProps) {
  const { colors } = useTheme();
  const radius = (size - STROKE) / 2;
  const circumference = 2 * Math.PI * radius;
  const ringProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.get()),
  }));
  const circle = {
    cx: size / 2,
    cy: size / 2,
    r: radius,
    fill: "none",
    strokeWidth: STROKE,
  };

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className="items-center justify-center"
    >
      <Svg width={size} height={size}>
        <Circle {...circle} stroke={colors.trackStrong} />
        <AnimatedCircle
          {...circle}
          stroke={color}
          strokeDasharray={circumference}
          rotation={-90}
          origin={[size / 2, size / 2]}
          animatedProps={ringProps}
        />
      </Svg>
      <View className="absolute">{children}</View>
    </View>
  );
}
