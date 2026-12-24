import { View } from "react-native";
import type { PropsWithChildren } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export type ScreenAreaProps = PropsWithChildren;

export function ScreenArea({ children }: ScreenAreaProps) {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-background" style={{ paddingTop: top, paddingBottom: bottom }}>
      {children}
    </View>
  );
}
