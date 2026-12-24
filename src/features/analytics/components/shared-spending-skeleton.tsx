import { View } from "react-native";
import { ICON_SIZE } from "@/theme/icons";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react-native";
import { Skeleton } from "@/components/ui/skeleton";
import { FieldLabel } from "@/components/ui/field-label";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import {
  ANALYTICS_MESSAGES,
  SPLIT_SPENDING_MESSAGES,
} from "@/features/analytics/analytics.messages";

export function SharedSpendingSkeleton() {
  const { colors } = useTheme();
  return (
    <>
      <SkeletonGroup>
        <Card variant="summary" className="mt-space-xl">
          <FieldLabel label={ANALYTICS_MESSAGES.yourShare} />
          <Skeleton text="type-amount" className="mt-space-xs w-3/5" />
          <Skeleton text="type-caption" className="mt-space-2xs w-3/4" />
        </Card>
        <FieldLabel
          className="mt-space-3xl mb-space-sm"
          label={ANALYTICS_MESSAGES.sharedPurchases}
        />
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
                <ChevronRight color={colors.mutedForeground} size={ICON_SIZE.md} />
              </View>
            </Card>
          ))}
        </View>
      </SkeletonGroup>
      <Button
        disabled
        className="mt-space-md"
        title={SPLIT_SPENDING_MESSAGES.open}
        variant="link"
      />
    </>
  );
}
