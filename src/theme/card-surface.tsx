import { ARTWORK_SIZE_VARIABLES } from "./sizes";
import { VariableContextProvider } from "nativewind";
import { ThemeContext, useTheme } from "./use-theme";
import { useMemo, type PropsWithChildren } from "react";
import { getColors, getThemeVariables } from "./colors";

// Payment card artwork always uses dark surfaces, including the copy controls.
export function CardSurface({ children }: PropsWithChildren) {
  const theme = useTheme();
  const colors = useMemo(
    () => getColors({ ...theme.preference, mode: "dark" }),
    [theme.preference],
  );
  const variables = useMemo(
    () => ({ ...getThemeVariables(colors), ...ARTWORK_SIZE_VARIABLES }),
    [colors],
  );
  return (
    <ThemeContext.Provider value={{ ...theme, colors }}>
      <VariableContextProvider value={variables}>{children}</VariableContextProvider>
    </ThemeContext.Provider>
  );
}
