import type { ThemeColors } from "./colors";
import type { ThemeMode } from "./theme.types";
import { DarkTheme, DefaultTheme } from "expo-router/react-navigation";

export function getNavigationTheme(mode: ThemeMode, colors: ThemeColors) {
  const base = mode === "dark" ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      background: colors.background,
      border: colors.border,
      card: colors.card,
      notification: colors.destructive,
      primary: colors.primary,
      text: colors.foreground,
    },
  };
}
