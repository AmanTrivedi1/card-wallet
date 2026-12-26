import { View } from "react-native";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FieldLabel } from "@/components/ui/field-label";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { CARD_BILLS_MESSAGES } from "@/features/bills/bills.messages";

export function BillsSkeleton() {
  return (
    <SkeletonGroup>
      <FieldLabel className="mt-space-xl mb-space-sm" label={CARD_BILLS_MESSAGES.comingUp} />
      <View className="gap-space-sm">
        {[0, 1, 2].map((index) => (
          <Card key={index} className="flex-row items-center gap-space-sm">
            <Skeleton className="h-9 w-13 rounded-sm" />
            <View className="flex-1">
              <Skeleton text="type-row-title" className="w-3/4" />
              <Skeleton text="type-caption" className="w-1/2" />
            </View>
            <Skeleton className="size-button rounded-full" />
          </Card>
        ))}
      </View>
      <View className="mt-space-md flex-row items-center gap-space-sm rounded-xl border border-dashed border-border-strong px-space-md py-space-md">
        <Skeleton className="size-5 rounded-full" />
        <View className="flex-1">
          <Skeleton text="type-description" />
          <Skeleton text="type-description" className="w-1/2" />
        </View>
      </View>
    </SkeletonGroup>
  );
}
