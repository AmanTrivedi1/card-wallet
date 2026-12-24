import { View } from "react-native";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FieldLabel } from "@/components/ui/field-label";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { CategoryRowsSkeleton } from "./category-rows-skeleton";
import { CARD_ANALYTICS_MESSAGES } from "@/features/analytics/analytics.messages";

/** Matches CardAnalyticsView below its header, down to the categories. */
export function CardAnalyticsSkeleton() {
  return (
    <SkeletonGroup>
      <Skeleton className="mt-space-lg h-11 rounded-xl" />
      <Card variant="summary" className="mt-space-sm">
        <View className="flex-row items-center gap-space-md">
          <Skeleton className="h-12 w-16 rounded-lg" />
          <View className="flex-1">
            <Skeleton text="type-item" className="w-2/3" />
            <Skeleton text="type-caption" className="mt-space-3xs w-1/4" />
          </View>
        </View>
        <Skeleton text="type-amount" className="mt-space-lg w-3/5" />
        <Skeleton text="type-description" className="w-1/3" />
      </Card>
      <FieldLabel className="mt-space-3xl mb-space-sm" label={CARD_ANALYTICS_MESSAGES.byCategory} />
      <CategoryRowsSkeleton />
    </SkeletonGroup>
  );
}
