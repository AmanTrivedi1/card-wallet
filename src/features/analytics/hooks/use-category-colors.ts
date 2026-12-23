import { useTheme } from "@/theme/use-theme";
import { CHART_SERIES_COLORS } from "@/theme/colors";
import type { AppCategory } from "@/features/statements/statements.types";
import { APP_CATEGORIES } from "@/features/statements/statements.constants";

export function useCategoryColors() {
  const { preference } = useTheme();
  const palette = CHART_SERIES_COLORS[preference.mode];
  return (category: AppCategory) => palette[APP_CATEGORIES.indexOf(category)]!;
}
