import { VariableContextProvider } from "nativewind";
import { useMemo, type PropsWithChildren } from "react";
import { getColors, getThemeVariables } from "./colors";
import { ThemeContext, useTheme } from "./use-theme";

// Payment card artwork always uses dark surfaces, including the copy controls.
export function CardSurface({ children }: PropsWithChildren) {
  const theme = useTheme();
  const colors = useMemo(
    () => getColors({ ...theme.preference, mode: "dark" }),
    [theme.preference],
  );
  const variables = useMemo(() => getThemeVariables(colors), [colors]);
  return (
    <ThemeContext.Provider value={{ ...theme, colors }}>
      <VariableContextProvider value={variables}>{children}</VariableContextProvider>
    </ThemeContext.Provider>
  );
}
