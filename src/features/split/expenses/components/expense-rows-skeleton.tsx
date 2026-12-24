import { View } from "react-native";
import { Skeleton } from "@/components/ui/skeleton";

export type ExpenseRowsSkeletonProps = { count?: number; hasDetail?: boolean };

export function ExpenseRowsSkeleton({ count = 3, hasDetail = true }: ExpenseRowsSkeletonProps) {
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
    </View>
  ));
}
