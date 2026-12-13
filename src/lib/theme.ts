import { DarkTheme } from "expo-router/react-navigation";

export const COLORS = {
  background: "#0A0A0B",
  foreground: "#F2F0EB",
  card: "#151517",
  primary: "#F2F0EB",
  mutedForeground: "#9A978F",
  accent: "#D4B483",
  destructive: "#F08A6C",
  success: "#7FD1AE",
  border: "rgba(255, 255, 255, 0.08)",
  placeholder: "#6E6C67",
} as const;

export const FONT_FAMILY = {
  bodyRegular: "InterRegular",
  bodyMedium: "InterMedium",
  bodySemibold: "InterSemibold",
  display: "FrauncesRegular",
  displayItalic: "FrauncesItalic",
} as const;

export const NAV_THEME = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: COLORS.background,
    border: COLORS.border,
    card: COLORS.card,
    notification: COLORS.destructive,
    primary: COLORS.primary,
    text: COLORS.foreground,
  },
};
