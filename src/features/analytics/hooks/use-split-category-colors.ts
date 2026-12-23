import { useTheme } from "@/theme/use-theme";
import { CHART_SERIES_COLORS } from "@/theme/colors";
import { CATEGORIES } from "@/features/split/expenses/expenses.constants";
import type { SpendingRow } from "@/features/split/spending/spending.schemas";

/** Split has one category more than the palette has colours, so "other" is grey. */
export function useSplitCategoryColors() {
  const { colors, preference } = useTheme();
  const palette = CHART_SERIES_COLORS[preference.mode];
  return (category: SpendingRow["category"]) =>
    palette[CATEGORIES.findIndex((item) => item.key === category)] ?? colors.mutedForeground;
}
