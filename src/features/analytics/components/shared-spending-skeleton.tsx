import { View } from "react-native";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FieldLabel } from "@/components/ui/field-label";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { ANALYTICS_MESSAGES } from "@/features/analytics/analytics.messages";

/** Matches SharedSpending. */
export function SharedSpendingSkeleton() {
  return (
    <SkeletonGroup>
      <Card variant="summary" className="mt-space-xl">
        <FieldLabel label={ANALYTICS_MESSAGES.yourShare} />
        <Skeleton text="type-amount" className="mt-space-xs w-3/5" />
        <Skeleton text="type-caption" className="mt-space-2xs w-3/4" />
      </Card>
      <FieldLabel className="mt-space-3xl mb-space-sm" label={ANALYTICS_MESSAGES.sharedPurchases} />
      <View className="gap-space-sm">
        {[0, 1, 2].map((index) => (
          <Card key={index} className="flex-row items-center gap-space-md">
            <Skeleton className="size-11 rounded-lg" />
            <View className="flex-1">
              <Skeleton text="type-item" className="w-2/3" />
              <Skeleton text="type-caption" className="mt-space-3xs w-4/5" />
            </View>
            <Skeleton text="type-item" className="w-16" />
          </Card>
        ))}
      </View>
    </SkeletonGroup>
  );
}
