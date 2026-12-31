import { ARTWORK_SIZE_VARIABLES } from "./sizes";
import { VariableContextProvider } from "nativewind";
import { ThemeContext, useTheme } from "./use-theme";
import { useMemo, type PropsWithChildren } from "react";
import { getColors, getThemeVariables } from "./colors";

// The sample cards on the welcome page stay dark in both modes.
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
