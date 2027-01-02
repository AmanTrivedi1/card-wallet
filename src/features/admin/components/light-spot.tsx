import { useTheme } from "@/theme/use-theme";
import { edgePoint } from "@/features/admin/utils/edge-point";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";

const SIZE = 120;

export type LightSpotProps = {
  offset: number;
  progress: SharedValue<number>;
  card: { width: number; height: number };
};

export function LightSpot({ offset, progress, card }: LightSpotProps) {
  const { colors } = useTheme();
  const position = useAnimatedStyle(() => {
    const { x, y } = edgePoint(progress.get(), card.width, card.height);
    const center = offset - SIZE / 2;
    return { transform: [{ translateX: x + center }, { translateY: y + center }] };
  });
  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className="absolute top-0 left-0"
      style={position}
    >
      <Svg width={SIZE} height={SIZE} viewBox="0 0 2 2">
        <Defs>
          <RadialGradient id="light">
            <Stop offset="0" stopColor={colors.accent} stopOpacity={1} />
            <Stop offset="1" stopColor={colors.accent} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={1} cy={1} r={1} fill="url(#light)" />
      </Svg>
    </Animated.View>
  );
}
