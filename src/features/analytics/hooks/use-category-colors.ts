import { APP_CATEGORIES } from "@/features/statements/statements.constants";
import type { AppCategory } from "@/features/statements/statements.types";
import { CHART_SERIES_COLORS } from "@/theme/colors";
import { useTheme } from "@/theme/use-theme";

export function useCategoryColors() {
  const { preference } = useTheme();
  const palette = CHART_SERIES_COLORS[preference.mode];
  return (category: AppCategory) => palette[APP_CATEGORIES.indexOf(category)]!;
}
