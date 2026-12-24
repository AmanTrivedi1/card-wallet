import { View } from "react-native";
import { Skeleton } from "@/components/ui/skeleton";

export type ExpenseRowsSkeletonProps = { count?: number };

/** Matches ExpenseRow. Put it inside a SkeletonGroup. */
export function ExpenseRowsSkeleton({ count = 3 }: ExpenseRowsSkeletonProps) {
  return Array.from({ length: count }, (_, index) => (
    <View
      key={index}
      className="min-h-row flex-row items-center gap-space-sm border-b border-border py-space-sm"
    >
      <Skeleton className="size-10 rounded-lg" />
      <View className="flex-1">
        <Skeleton text="type-row-title" className="w-1/2" />
        <Skeleton text="type-description" className="w-3/4" />
      </View>
    </View>
  ));
}
