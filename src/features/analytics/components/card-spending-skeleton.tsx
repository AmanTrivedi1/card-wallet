import { View } from "react-native";
import { ICON_SIZE } from "@/theme/icons";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { ChevronRight } from "lucide-react-native";
import { Skeleton } from "@/components/ui/skeleton";
import { FieldLabel } from "@/components/ui/field-label";
import { TrendBarsSkeleton } from "./trend-bars-skeleton";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { CategoryRowsSkeleton } from "./category-rows-skeleton";
import { ANALYTICS_MESSAGES } from "@/features/analytics/analytics.messages";

export function CardSpendingSkeleton() {
  const { colors } = useTheme();
  return (
    <SkeletonGroup>
      <Card variant="summary" className="mt-space-xl">
        <FieldLabel label={ANALYTICS_MESSAGES.allCards} />
        <Skeleton text="type-amount" className="mt-space-xs w-3/5" />
        <Skeleton text="type-medium" className="mt-space-2xs w-1/2" />
        <TrendBarsSkeleton />
      </Card>
      <FieldLabel className="mt-space-3xl mb-space-sm" label={ANALYTICS_MESSAGES.byCard} />
      <View className="gap-space-sm">
        {[0, 1].map((index) => (
          <Card key={index} className="flex-row items-center gap-space-md">
            <Skeleton className="h-11 w-15 rounded-lg" />
            <View className="flex-1">
              <Skeleton text="type-item" className="w-3/4" />
              <Skeleton text="type-caption" className="mt-space-3xs w-1/3" />
            </View>
            <Skeleton text="type-item" className="w-20" />
            <ChevronRight color={colors.mutedForeground} size={ICON_SIZE.md} />
          </Card>
        ))}
      </View>
      <View className="mt-space-3xl mb-space-sm flex-row items-center justify-between">
        <FieldLabel label={ANALYTICS_MESSAGES.topCategories} />
        <Skeleton text="type-medium" className="w-16" />
      </View>
      <CategoryRowsSkeleton />
    </SkeletonGroup>
  );
}
