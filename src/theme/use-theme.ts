import { createContext, useContext } from "react";
import type { ThemeColors } from "./colors";
import type { ThemePreference } from "./theme.types";

type ThemeContextValue = {
  preference: ThemePreference;
  colors: ThemeColors;
  preview: (value: ThemePreference | null) => void;
  save: () => Promise<void>;
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error("useTheme must be used inside AppThemeProvider");
  return theme;
}
