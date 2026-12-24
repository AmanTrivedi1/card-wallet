import { ThemeContext } from "./use-theme";
import { getSizeVariables } from "./sizes";
import { ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { getNavigationTheme } from "./navigation";
import { VariableContextProvider } from "nativewind";
import type { ThemePreference } from "./theme.types";
import { loadTheme, saveTheme } from "./theme-storage";
import { getColors, getThemeVariables } from "./colors";
import { useEffect, useMemo, useState, type PropsWithChildren } from "react";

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
      variables: { ...getThemeVariables(colors), ...getSizeVariables(preference.sizes) },
      navigation: getNavigationTheme(preference.mode, colors),
    };
  }, [preference]);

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
