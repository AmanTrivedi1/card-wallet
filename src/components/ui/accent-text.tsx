import { Text } from "react-native";
import { useTheme } from "@/theme/use-theme";
import type { PropsWithChildren } from "react";

export type AccentTextProps = PropsWithChildren;

/** Reads the theme directly: a `text-accent` class inside a heading can keep an old accent. */
export function AccentText({ children }: AccentTextProps) {
  const { colors } = useTheme();
  return (
    <Text className="font-display-italic" style={{ color: colors.accent }}>
      {children}
    </Text>
  );
}
