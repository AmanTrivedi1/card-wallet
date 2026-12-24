import { View } from "react-native";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FieldLabel } from "@/components/ui/field-label";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { ANALYTICS_MESSAGES } from "@/features/analytics/analytics.messages";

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
          <Card key={index} variant="list">
            <View className="min-h-row flex-row items-center gap-space-xs py-space-xs">
              <Skeleton className="size-9 rounded-full" />
              <View className="flex-1">
                <Skeleton text="type-row-title" className="w-1/2" />
                <Skeleton text="type-description" className="w-3/4" />
              </View>
              <Skeleton text="type-row-title" className="w-16" />
            </View>
          </Card>
        ))}
      </View>
    </SkeletonGroup>
  );
}
