import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { useTheme } from "@/theme/use-theme";
import { ICON_SIZE, ICON_STROKE } from "@/theme/icons";
import { formatPaise } from "@/features/statements/utils/money";
import type { AppCategory } from "@/features/statements/statements.types";
import { APP_CATEGORY_LABELS } from "@/features/statements/statements.messages";
import { useCategoryColors } from "@/features/analytics/hooks/use-category-colors";
import { CATEGORY_ICONS } from "@/features/statements/components/transaction-icons";

export type CategorySpendRowProps = {
  category: AppCategory;
  paise: number;
  maxPaise: number;
  className?: string;
};

export function CategorySpendRow({ category, paise, maxPaise, className }: CategorySpendRowProps) {
  const { colors } = useTheme();
  const colorOf = useCategoryColors();
  const Icon = CATEGORY_ICONS[category];
  const label = APP_CATEGORY_LABELS[category];
  const amount = formatPaise(paise);
  const fill = maxPaise > 0 ? Math.max(0, Math.min(1, paise / maxPaise)) : 0;

  return (
    <View
      accessible
      accessibilityLabel={`${label}, ${amount}`}
      className={cn("flex-row items-center gap-space-md", className)}
    >
      <View className="size-11 items-center justify-center rounded-lg border border-border bg-background">
        <Icon color={colors.accent} size={ICON_SIZE.lg} strokeWidth={ICON_STROKE.line} />
      </View>
      <View className="flex-1 gap-space-xs">
        <View className="flex-row justify-between gap-space-sm">
          <Text className="type-item text-foreground">{label}</Text>
          <Text className="type-item text-foreground">{amount}</Text>
        </View>
        <View className="h-2 overflow-hidden rounded-full bg-track">
          <View
            className="h-full rounded-full"
            style={{ width: `${fill * 100}%`, backgroundColor: colorOf(category) }}
          />
        </View>
      </View>
    </View>
  );
}
