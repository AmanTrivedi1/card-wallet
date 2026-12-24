import { View } from "react-native";
import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { ChevronRight } from "lucide-react-native";
import { Skeleton } from "@/components/ui/skeleton";

export type ExpenseRowsSkeletonProps = { count?: number; hasDetail?: boolean; hasArrow?: boolean };

export function ExpenseRowsSkeleton({
  count = 3,
  hasDetail = true,
  hasArrow = false,
}: ExpenseRowsSkeletonProps) {
  const { colors } = useTheme();
  return Array.from({ length: count }, (_, index) => (
    <View
      key={index}
      className="min-h-row flex-row items-center gap-space-sm border-b border-border py-space-sm"
    >
      <Skeleton className="size-10 rounded-lg" />
      <View className="flex-1">
        <Skeleton text="type-row-title" className="w-1/2" />
        {hasDetail ? <Skeleton text="type-description" className="w-3/4" /> : null}
      </View>
      {hasArrow ? <ChevronRight color={colors.foreground} size={ICON_SIZE.lg} /> : null}
    </View>
  ));
}
