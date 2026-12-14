import { ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { VariableContextProvider } from "nativewind";
import { useEffect, useMemo, useState, type PropsWithChildren } from "react";
import { getColors, getThemeVariables } from "./colors";
import { getNavigationTheme } from "./navigation";
import { loadTheme, saveTheme } from "./theme-storage";
import type { ThemePreference } from "./theme.types";
import { ThemeContext } from "./use-theme";

export function AppThemeProvider({ children }: PropsWithChildren) {
  const [saved, setSaved] = useState<ThemePreference | null>(null);
  const [draft, preview] = useState<ThemePreference | null>(null);
  const preference = draft ?? saved;

  useEffect(() => {
    let active = true;
    void loadTheme().then((value) => {
      if (active) setSaved(value);
    });
    return () => {
      active = false;
    };
  }, []);

  const theme = useMemo(() => {
    if (!preference) return null;
    const colors = getColors(preference);
    const save = async () => {
      await saveTheme(preference);
      setSaved(preference);
      preview(null);
    };
    return {
      context: { preference, colors, preview, save },
      variables: getThemeVariables(colors),
      navigation: getNavigationTheme(preference.mode, colors),
    };
  }, [preference]);

  // Restore the device preference while the launch splash is still visible.
  if (!theme) return null;
  return (
    <ThemeContext.Provider value={theme.context}>
      <VariableContextProvider value={theme.variables}>
        <ThemeProvider value={theme.navigation}>
          <StatusBar style={theme.navigation.dark ? "light" : "dark"} />
          {children}
        </ThemeProvider>
      </VariableContextProvider>
    </ThemeContext.Provider>
  );
}
