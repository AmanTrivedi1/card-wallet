import { View } from "react-native";
import { LightSpot } from "./light-spot";
import { useIsFocused } from "expo-router";
import { EDGE_LIGHT_MS } from "@/theme/motion";
import { useEffect, useState, type PropsWithChildren } from "react";
import {
  cancelAnimation,
  Easing,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

const GLOW_AND_LINE = [
  { reach: 6, opacity: 0.1 },
  { reach: 3.5, opacity: 0.22 },
  { reach: 1.5, opacity: 1 },
];

export type EdgeLightProps = PropsWithChildren;

export function EdgeLight({ children }: EdgeLightProps) {
  const isFocused = useIsFocused();
  const isMotionReduced = useReducedMotion();
  const progress = useSharedValue(0);
  const [card, setCard] = useState({ width: 0, height: 0 });
  const isMoving = isFocused && !isMotionReduced && card.width > 0;

  useEffect(() => {
    if (!isMoving) return;
    const round = withTiming(1, { duration: EDGE_LIGHT_MS, easing: Easing.linear });
    progress.set(0);
    progress.set(withRepeat(round, -1));
    return () => cancelAnimation(progress);
  }, [isMoving, progress]);

  return (
    <View onLayout={({ nativeEvent }) => setCard(nativeEvent.layout)}>
      {isMoving
        ? GLOW_AND_LINE.map(({ reach, opacity }) => (
            <View
              key={reach}
              pointerEvents="none"
              className="absolute overflow-hidden rounded-xl"
              style={{ inset: -reach, opacity }}
            >
              <LightSpot offset={reach} progress={progress} card={card} />
            </View>
          ))
        : null}
      {children}
    </View>
  );
}
